#!/usr/bin/env node

import { dirname, relative, resolve } from "node:path";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = resolve(packageRoot, "dist");
const typesEntry = resolve(distDir, "packages/core/src/index.d.ts");

if (!existsSync(typesEntry)) {
  throw new Error(
    `[types] l'entrée déclarée par package.json#types est absente : ${relative(distDir, typesEntry)}`,
  );
}

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = resolve(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith(".d.ts")) files.push(path);
  }
};
walk(distDir);

const relativeSpecifier = /(?:from\s*|import\s*\(\s*)["'](\.[^"']*)["']/g;
const dangling = [];
for (const file of files) {
  for (const match of readFileSync(file, "utf8").matchAll(relativeSpecifier)) {
    const spec = match[1];
    if (/\.(css|json|svg|png|jpe?g|webp)$/.test(spec)) continue;
    const base = resolve(dirname(file), spec.replace(/\.js$/, ""));
    if (existsSync(`${base}.d.ts`) || existsSync(resolve(base, "index.d.ts"))) continue;
    dangling.push(`${relative(distDir, file)} → ${spec}`);
  }
}

if (dangling.length > 0) {
  const preview = dangling.slice(0, 8).join("\n  ");
  throw new Error(
    `[types] ${dangling.length} référence(s) de type PENDANTE(s) dans dist/ — le paquet publierait des props ` +
      `silencieusement \`any\` chez le consommateur (skipLibCheck avale le TS2307).\n  ${preview}` +
      (dangling.length > 8 ? `\n  … et ${dangling.length - 8} autre(s)` : "") +
      `\n\nCause la plus probable : les déclarations de components/bpm/ n'ont pas été émises — ` +
      `TS résout \`react\` depuis la RACINE du dépôt, donc \`npm ci\` y est requis avant de construire le core.`,
  );
}

console.log(`[types] ${files.length} déclaration(s) auto-contenue(s) vérifiée(s).`);
