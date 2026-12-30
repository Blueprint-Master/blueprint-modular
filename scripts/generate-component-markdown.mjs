#!/usr/bin/env node
/**
 * Writes one short Markdown page per component in public/composants/<slug>.md,
 * served at https://blueprint-modular.com/composants/<slug>.md.
 *
 * llms.txt holds the whole catalogue and exceeds what most agents read in one
 * fetch. These pages answer one question at a time, in English first, and are
 * what documentation indexes (Context7) read from the repository.
 *
 *   node scripts/generate-component-markdown.mjs           writes the pages
 *   node scripts/generate-component-markdown.mjs --check   fails when they are stale
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const json = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const { components } = json("lib/generated/mcp-registry.json");
const types = json("lib/generated/mcp-types.json");
const en = json("lib/mcp/descriptions-en.json");
const usage = json("lib/mcp/usage-evidence.json");
const dir = path.join(root, "public/composants");
const site = "https://blueprint-modular.com";
const link = (name) => {
  const slug = components.find((c) => c.name === name)?.slug;
  return slug ? `[${name}](${site}/composants/${slug}.md)` : null;
};

function page(c) {
  const seen = usage.components[c.slug];
  const related = [...new Set([...(c.semantics?.agentGuidance?.pairWith ?? []), ...(c.associated ?? [])])].map(link).filter(Boolean);
  return [
    `# ${c.name}`,
    `${en[c.slug]} Part of Blueprint Modular (\`@blueprint-modular/core\`), typed React and Python components for data apps.`,
    `*${c.description}*`,
    "```bash\nnpm install @blueprint-modular/core\n```",
    `## Example\n\n\`\`\`tsx\nimport { bpm } from "@blueprint-modular/core";\nimport "@blueprint-modular/core/dist/style.css";\n\n${c.example}\n\`\`\``,
    `## Props\n\nA star marks a required prop.\n\n\`\`\`ts\n${(c.props ?? "").trim()}\n\`\`\``,
    types[c.slug] && `## Types\n\n\`\`\`ts\n${types[c.slug].trim()}\n\`\`\``,
    c.semantics && `## When to use it\n\n${c.semantics.agentGuidance.use}${c.semantics.agentGuidance.avoid ? `\n\nAvoid: ${c.semantics.agentGuidance.avoid}` : ""}`,
    related.length && `## Related\n\n${related.join(" · ")}`,
    seen && `## Field use\n\nReferenced in ${seen.apps} generated applications, ${seen.passed} of which passed an automated browser check (measured ${usage.measuredOn}).`,
    `[Live demo](${site}/composants/${c.slug}) · [All components](${site}/llms.txt) · [MCP server](${site}/mcp)`,
  ].filter(Boolean).join("\n\n") + "\n";
}

const wanted = new Map(components.map((c) => [`${c.slug}.md`, page(c)]));
const present = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".md")) : [];
if (process.argv.includes("--check")) {
  const stale = [...wanted].filter(([f, text]) => !present.includes(f) || fs.readFileSync(path.join(dir, f), "utf8") !== text).map(([f]) => f);
  const extra = present.filter((f) => !wanted.has(f));
  if (stale.length || extra.length) {
    console.error(`Stale component pages: ${[...stale, ...extra].slice(0, 10).join(", ")}. Run node scripts/generate-component-markdown.mjs`);
    process.exit(1);
  }
} else {
  fs.mkdirSync(dir, { recursive: true });
  for (const f of present) if (!wanted.has(f)) fs.unlinkSync(path.join(dir, f));
  for (const [f, text] of wanted) fs.writeFileSync(path.join(dir, f), text);
}
console.log(`${wanted.size} component pages in public/composants`);
