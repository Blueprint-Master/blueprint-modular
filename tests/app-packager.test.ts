import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import JSZip from "jszip";
import { afterEach, describe, expect, it } from "vitest";

import { DeterministicAppPackager } from "@/lib/export/packager";
import type { GeneratedApp } from "@/lib/export/types";

const directories: string[] = [];

function fixture(overrides: Partial<GeneratedApp> = {}): GeneratedApp {
  return {
    id: "beam-demo",
    title: "Suivi BEAM",
    description: "Tableau de suivi anonymisé.",
    code: "export default function Page(){return <main>BEAM</main>}",
    schema: {
      tables: [{ name: "measure", columns: [{ name: "value", type: "number" }] }],
      relations: [],
    },
    migrations: ["CREATE TABLE measure(value REAL);\n"],
    computeFunctions: ["export const double = (value: number) => value * 2;\n"],
    components: ["bpm.metric", "bpm.lineChart"],
    createdAt: "2026-12-21T22:00:00.789Z",
    organizationId: "private-org-must-not-leak",
    ...overrides,
  };
}

async function output() {
  const root = process.env.MODULAR_PACKAGE_PROOF_DIR || tmpdir();
  const directory = await mkdtemp(join(root, "modular-packager-"));
  directories.push(directory);
  return directory;
}

afterEach(async () => {
  const completed = directories.splice(0);
  if (!process.env.MODULAR_PACKAGE_PROOF_DIR) {
    await Promise.all(completed.map((directory) => rm(directory, { recursive: true, force: true })));
  }
});

describe("DeterministicAppPackager", () => {
  it("produit deux ZIP strictement identiques et une empreinte vérifiable", async () => {
    const directory = await output();
    const packager = new DeterministicAppPackager(directory);
    const first = await packager.packageApp(fixture());
    const firstBytes = await readFile(first.bundlePath);
    const second = await packager.packageApp(fixture());
    const secondBytes = await readFile(second.bundlePath);

    expect(first.checksum).toMatch(/^[a-f0-9]{64}$/);
    expect(second.checksum).toBe(first.checksum);
    expect(secondBytes.equals(firstBytes)).toBe(true);
    expect(first.size).toBe(firstBytes.byteLength);
    expect((await stat(first.bundlePath)).mode & 0o777).toBe(0o600);
  });

  it("conserve les sources et contrats sans exposer l'organisation privée", async () => {
    const directory = await output();
    const result = await new DeterministicAppPackager(directory).packageApp(fixture());
    const bytes = await readFile(result.bundlePath);
    const zip = await JSZip.loadAsync(bytes, { checkCRC32: true });
    const names = Object.keys(zip.files).filter((name) => !zip.files[name].dir).sort();

    expect(names).toEqual([
      ".blueprintrc", ".env.example", "Dockerfile", "README.md", "app/globals.css",
      "app/layout.tsx", "app/page.tsx", "components.json", "compute/001.ts", "deploy.sh",
      "docker-compose.yml", "manifest.json", "migrations/001.sql", "package.json", "schema.json",
    ].sort());
    const identity = JSON.parse(await zip.file(".blueprintrc")!.async("string"));
    expect(identity).toMatchObject({ instance_id: "beam-demo", telemetry: false, domain: "custom" });
    expect(identity.generated_at).toBe("2026-12-21T22:00:00.000Z");
    expect(await zip.file("app/page.tsx")!.async("string")).toContain("<main>BEAM</main>");
    expect(JSON.parse(await zip.file("package.json")!.async("string")).scripts.build).toBe("next build --webpack");
    expect(bytes.includes(Buffer.from("private-org-must-not-leak"))).toBe(false);
  });

  it("refuse les identifiants traversants, dates invalides et sources vides", async () => {
    const packager = new DeterministicAppPackager(await output());
    await expect(packager.packageApp(fixture({ id: "../outside" }))).rejects.toThrow("id d'application invalide");
    await expect(packager.packageApp(fixture({ createdAt: "hier" }))).rejects.toThrow("date ISO valide");
    await expect(packager.packageApp(fixture({ code: "  " }))).rejects.toThrow("code d'application vide");
  });

  it("génère un déploiement explicite qui exige .env et valide Compose", async () => {
    const packager = new DeterministicAppPackager(await output());
    expect(packager.generateEnvTemplate(fixture())).not.toMatch(/(?:secret|token|password)\s*=/i);
    expect(packager.generateDeployScript(fixture())).toContain("docker compose config");
    expect(packager.generateDeployScript(fixture())).toContain("test -f .env");
    expect(packager.generateReadme(fixture())).toContain("ne prouvent ni le branchement");
  });
});
