import { NextResponse } from "next/server";
import { getPersonalModuleSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { extractTextFromBuffer, computeFileHash } from "@/lib/contract-extract";
import { analyzeContract } from "@/lib/ai/contract-analyzer";
import { isImportType, repositoryTypes } from "@/lib/contracts/types";

export const dynamic = "force-dynamic";

/** Si vous obtenez 413 (Payload Too Large), la limite peut venir du proxy/serveur (ex. 1 Mo).
 *  Augmentez la limite côté hébergement (ex. client_max_body_size dans nginx) si besoin. */

const ALLOWED_MIMES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];
const MAX_FILE_SIZE_MB = 50;
const MAX_FILE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export async function GET(request: Request) {
  const result = await getPersonalModuleSession();
  if (!result) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { user } = result;

  const { searchParams } = new URL(request.url);
  const workspace = searchParams.get("workspace");
  const contractType = searchParams.get("contractType");
  const status = searchParams.get("status");

  const where: { uploadedById: string; workspace?: string; contractType?: string; status?: string } = {
    uploadedById: user.id,
  };
  if (workspace && ["service1", "service2"].includes(workspace)) where.workspace = workspace;
  if (contractType) {
    if (!repositoryTypes.some(type => type === contractType)) {
      return NextResponse.json({ error: "Type de contrat inconnu" }, { status: 400 });
    }
    where.contractType = contractType;
  }
  if (status && ["pending", "analyzing", "done", "error"].includes(status)) where.status = status;

  const contracts = await prisma.contract.findMany({
    where,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      contractType: true,
      workspace: true,
      originalFilename: true,
      status: true,
      analysisProgress: true,
      extractedData: true,
      createdAt: true,
      analyzedAt: true,
    },
  });

  const list = contracts.map((c) => ({
    ...c,
    overall_risk_level: (c.extractedData as { overall_risk_level?: string } | null)?.overall_risk_level ?? null,
    supplier_name: (c.extractedData as { supplier_name?: string } | null)?.supplier_name ?? null,
    contract_date: (c.extractedData as { contract_date?: string } | null)?.contract_date ?? null,
    end_date: (c.extractedData as { end_date?: string } | null)?.end_date ?? null,
  }));

  return NextResponse.json(list);
}

export async function POST(request: Request) {
  const result = await getPersonalModuleSession();
  if (!result) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const { user } = result;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }
  const file = formData.get("file") as File | null;
  const workspace = (formData.get("workspace") as string) || "service1";
  const contractType = (formData.get("contractType") as string) || "other";

  if (!file || file.size === 0) return NextResponse.json({ error: "Aucun fichier fourni" }, { status: 400 });
  if (file.size > MAX_FILE_BYTES)
    return NextResponse.json({ error: `Fichier trop volumineux (max ${MAX_FILE_SIZE_MB} Mo)` }, { status: 400 });
  if (!ALLOWED_MIMES.includes(file.type))
    return NextResponse.json({ error: "Seuls PDF, DOCX et TXT sont acceptés" }, { status: 400 });
  if (!["service1", "service2"].includes(workspace))
    return NextResponse.json({ error: "Workspace invalide (service1 ou service2)" }, { status: 400 });
  const ct = contractType;
  if (!isImportType(ct))
    return NextResponse.json({ error: "Type de contrat invalide (supplier, cgv, other)" }, { status: 400 });

  let buf: Buffer;
  try {
    buf = Buffer.from(await file.arrayBuffer());
  } catch {
    return NextResponse.json({ error: "Impossible de lire le fichier" }, { status: 400 });
  }
  const fileHash = computeFileHash(buf);
  const baseDir = path.resolve(process.env.MODULAR_UPLOAD_DIR || "uploads", "contracts", user.id);
  const ext = path.extname(file.name) || ".pdf";
  const title = path.basename(file.name, ext) || file.name;
  const id = crypto.randomUUID();
  const filePath = path.join(baseDir, id + ext);
  try {
    await mkdir(baseDir, { recursive: true });
    await writeFile(filePath, buf, { flag: "wx", mode: 0o600 });
  } catch {
    return NextResponse.json({ error: "Enregistrement du fichier impossible" }, { status: 500 });
  }
  // Le verrou couvre aussi les anciennes bases qui contiennent des doublons historiques.
  const contract = await prisma.$transaction(async tx => {
    const lock = `contract-import:${user.id}:${fileHash}`;
    await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${lock}, 0))`;
    if (await tx.contract.findFirst({ where: { uploadedById: user.id, fileHash }, select: { id: true } })) return null;
    return tx.contract.create({ data: {
      id, title, contractType: ct, workspace, filePath, fileHash, originalFilename: file.name,
      fileSizeBytes: file.size, status: "analyzing", analysisProgress: 0, uploadedById: user.id,
    } });
  }).catch(async error => {
    await unlink(filePath);
    throw error;
  });
  if (!contract) {
    await unlink(filePath);
    return NextResponse.json({ error: "Un contrat avec le même fichier existe déjà" }, { status: 409 });
  }

  try {
    const text = await extractTextFromBuffer(buf, file.type, file.name);
    await prisma.contract.update({
      where: { id: contract.id },
      data: { analysisProgress: 30 },
    });
    const extractedData = await analyzeContract(text, ct);
    await prisma.contract.update({
      where: { id: contract.id },
      data: {
        status: "done",
        analysisProgress: 100,
        extractedData: extractedData as object,
        analyzedAt: new Date(),
      },
    });

    // Indexation embedding en arrière-plan (non bloquant)
    setImmediate(async () => {
      try {
        const { generateEmbedding } = await import("@/lib/ai/embedding-client");
        const data = extractedData as {
          executive_summary?: string;
          supplier_name?: string;
          key_obligations?: string[];
        } | null;
        const textToEmbed = [
          data?.executive_summary ?? "",
          data?.supplier_name ?? "",
          ...(data?.key_obligations ?? []),
          text.slice(0, 2000),
        ]
          .filter(Boolean)
          .join(" ");

        if (textToEmbed.trim().length > 50) {
          const vector = await generateEmbedding(textToEmbed);
          await prisma.contract.update({
            where: { id: contract.id },
            data: {
              embeddingVector: JSON.stringify(vector),
              embeddingAt: new Date(),
            },
          });
        }
      } catch (embErr) {
        console.warn(
          "[contracts] Embedding échoué:",
          embErr instanceof Error ? embErr.message : String(embErr)
        );
      }
    });
  } catch (err) {
    console.error("[contracts] analyse failed:", err instanceof Error ? err.message : String(err));
    await prisma.contract.update({
      where: { id: contract.id },
      data: { status: "error", analysisProgress: 0 },
    });
  }

  const updated = await prisma.contract.findUniqueOrThrow({ where: { id: contract.id } });
  return NextResponse.json(updated);
}
