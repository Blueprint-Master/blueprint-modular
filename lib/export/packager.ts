/**
 * Packager déterministe des sources produites par l'App Builder.
 *
 * Le ZIP est un relais reproductible, pas une preuve de déploiement. Il contient
 * le code fourni, le contrat de données, les migrations, les fonctions de calcul
 * et l'identité Modular. Aucun secret ni identifiant d'organisation n'est copié.
 */

import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import JSZip from "jszip";

import { APP_VERSION } from "@/lib/version";
import type { GeneratedApp, ExportPackage } from "./types";

const SAFE_ID = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/;
const FIXED_DEPENDENCIES = {
  "@blueprint-modular/core": "0.4.6",
  next: "16.1.6",
  react: "18.3.1",
  "react-dom": "18.3.1",
} as const;

export interface AppPackager {
  /** Génère le contenu docker-compose.yml. */
  generateDockerCompose(app: GeneratedApp): string;
  /** Génère le template .env. */
  generateEnvTemplate(app: GeneratedApp): string;
  /** Génère le script de déploiement. */
  generateDeployScript(app: GeneratedApp): string;
  /** Produit un ZIP déterministe et ses métadonnées. Inclut .blueprintrc à la racine. */
  packageApp(app: GeneratedApp): Promise<ExportPackage>;
  /** Génère le README du package. */
  generateReadme(app: GeneratedApp): string;
}

function normalizedDate(value: string): Date {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw new Error("createdAt doit être une date ISO valide");
  date.setUTCMilliseconds(0);
  return date;
}

function assertApp(app: GeneratedApp): Date {
  if (!SAFE_ID.test(app.id)) throw new Error("id d'application invalide");
  if (!app.title.trim()) throw new Error("titre d'application vide");
  if (!app.code.trim()) throw new Error("code d'application vide");
  if (!Array.isArray(app.schema?.tables) || !Array.isArray(app.schema?.relations)) {
    throw new Error("schéma de données invalide");
  }
  for (const [label, values] of [
    ["migrations", app.migrations],
    ["computeFunctions", app.computeFunctions],
    ["components", app.components],
  ] as const) {
    if (!Array.isArray(values) || values.some((value) => typeof value !== "string")) {
      throw new Error(`${label} invalide`);
    }
  }
  return normalizedDate(app.createdAt);
}

function stableJson(value: unknown): string {
  return JSON.stringify(value, null, 2) + "\n";
}

function blueprintIdentity(app: GeneratedApp) {
  return {
    blueprint: "modular",
    version: APP_VERSION,
    generated_by: "maker",
    generated_at: normalizedDate(app.createdAt).toISOString(),
    instance_id: app.id,
    domain: "custom",
    entities: app.schema.tables.map((table) => table.name),
    components: [...app.components],
    modules: [],
    telemetry: false,
  } as const;
}

function generatedPackageJson(app: GeneratedApp): string {
  return stableJson({
    name: `modular-${app.id.toLowerCase()}`,
    version: "0.0.0",
    private: true,
    scripts: { build: "next build --webpack", start: "next start", dev: "next dev" },
    dependencies: FIXED_DEPENDENCIES,
    devDependencies: {
      "@types/node": "22.9.0",
      "@types/react": "18.3.12",
      "@types/react-dom": "18.3.1",
      typescript: "5.6.3",
    },
  });
}

function dockerfile(): string {
  return [
    "FROM node:22.12.0-alpine AS build",
    "WORKDIR /app",
    "COPY package.json ./",
    "RUN npm install --ignore-scripts --no-audit --no-fund",
    "COPY . .",
    "RUN npm run build",
    "ENV NODE_ENV=production",
    "EXPOSE 3000",
    'CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0"]',
    "",
  ].join("\n");
}

function layout(): string {
  return [
    'import "@blueprint-modular/core/complete.css";',
    'import "./globals.css";',
    "",
    "export default function RootLayout({ children }: { children: React.ReactNode }) {",
    '  return <html lang="fr"><body>{children}</body></html>;',
    "}",
    "",
  ].join("\n");
}

function globals(): string {
  return "*{box-sizing:border-box}html,body{margin:0;min-height:100%}body{font-family:system-ui,sans-serif}\n";
}

function addText(zip: JSZip, path: string, value: string, date: Date, unixPermissions = 0o644) {
  zip.file(path, value, { date, createFolders: true, unixPermissions });
}

export class DeterministicAppPackager implements AppPackager {
  private readonly outputDirectory: string;

  constructor(outputDirectory: string) {
    if (!outputDirectory.trim()) throw new Error("répertoire de sortie vide");
    this.outputDirectory = resolve(outputDirectory);
  }

  generateDockerCompose(app: GeneratedApp): string {
    assertApp(app);
    return [
      "services:",
      "  app:",
      "    build: .",
      "    restart: unless-stopped",
      "    env_file: .env",
      "    ports:",
      '      - "${PORT:-3000}:3000"',
      "",
    ].join("\n");
  }

  generateEnvTemplate(app: GeneratedApp): string {
    assertApp(app);
    return "# Copiez ce fichier vers .env. Aucun secret n'est inclus.\nPORT=3000\n";
  }

  generateDeployScript(app: GeneratedApp): string {
    assertApp(app);
    return [
      "#!/bin/sh",
      "set -eu",
      'test -f .env || { echo "Copiez .env.example vers .env avant le lancement." >&2; exit 1; }',
      "docker compose config >/dev/null",
      "docker compose up --build -d",
      "",
    ].join("\n");
  }

  generateReadme(app: GeneratedApp): string {
    assertApp(app);
    return [
      `# ${app.title}`,
      "",
      app.description.trim() || "Application générée avec Blueprint Modular.",
      "",
      "## Contenu et limites",
      "",
      "Ce ZIP conserve le code et les contrats fournis au packager. Sa génération et son empreinte",
      "ne prouvent ni le branchement à des données réelles, ni un déploiement réussi. Vérifiez le",
      "code, les migrations et les dépendances avant toute mise en service.",
      "",
      "Aucun secret, identifiant d'organisation ou donnée de production n'est inclus.",
      "",
      "## Reconstruction locale",
      "",
      "1. Installer Node.js 22.12 ou ultérieur.",
      "2. Exécuter `npm install --ignore-scripts --no-audit --no-fund`.",
      "3. Exécuter `npm run build`, puis `npm run start`.",
      "",
      "## Docker",
      "",
      "Copier `.env.example` vers `.env`, relire les valeurs puis exécuter `./deploy.sh`.",
      "",
    ].join("\n");
  }

  async packageApp(app: GeneratedApp): Promise<ExportPackage> {
    const date = assertApp(app);
    const zip = new JSZip();
    const manifest = {
      schemaVersion: 1,
      appId: app.id,
      title: app.title,
      description: app.description,
      createdAt: date.toISOString(),
      components: [...app.components],
      migrationCount: app.migrations.length,
      computeFunctionCount: app.computeFunctions.length,
      sourceOnly: true,
    };

    addText(zip, ".blueprintrc", stableJson(blueprintIdentity(app)), date);
    addText(zip, "manifest.json", stableJson(manifest), date);
    addText(zip, "schema.json", stableJson(app.schema), date);
    addText(zip, "components.json", stableJson(app.components), date);
    addText(zip, "package.json", generatedPackageJson(app), date);
    addText(zip, "app/page.tsx", app.code.endsWith("\n") ? app.code : app.code + "\n", date);
    addText(zip, "app/layout.tsx", layout(), date);
    addText(zip, "app/globals.css", globals(), date);
    addText(zip, "Dockerfile", dockerfile(), date);
    addText(zip, "docker-compose.yml", this.generateDockerCompose(app), date);
    addText(zip, ".env.example", this.generateEnvTemplate(app), date);
    addText(zip, "deploy.sh", this.generateDeployScript(app), date, 0o755);
    addText(zip, "README.md", this.generateReadme(app), date);
    app.migrations.forEach((value, index) => {
      addText(zip, `migrations/${String(index + 1).padStart(3, "0")}.sql`, value, date);
    });
    app.computeFunctions.forEach((value, index) => {
      addText(zip, `compute/${String(index + 1).padStart(3, "0")}.ts`, value, date);
    });

    const buffer = await zip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
      compressionOptions: { level: 9 },
      platform: "UNIX",
    });
    const checksum = createHash("sha256").update(buffer).digest("hex");
    await mkdir(this.outputDirectory, { recursive: true });
    const bundlePath = resolve(this.outputDirectory, `${app.id}-${checksum.slice(0, 12)}.zip`);
    await writeFile(bundlePath, buffer, { mode: 0o600 });

    return {
      appId: app.id,
      bundlePath,
      checksum,
      size: buffer.byteLength,
      createdAt: date.toISOString(),
    };
  }
}
