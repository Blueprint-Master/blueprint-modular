import { assets, bundle } from "./scripts/assets.mjs";
import { defineConfig } from "vite";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

// Capture the actual distributable sources once, outside the browser bundle.
// A new export can build and export itself again.
const roots = [
  "app.spec.json",
  "app.schema.json",
  "package.json",
  "package-lock.json",
  "index.html",
  "vite.config.js",
  "tailwind.config.js",
  "postcss.config.js",
  "MODIFIER.md",
  "README.md",
  "décision.md",
  "decisions.md",
  "GUIDE-IA.md",
  "REPRISE.md",
  "src",
  "components",
  "scripts",
  "tests",
];
function readTree(name) {
  const entries = readdirSync(resolve(name), { withFileTypes: true });
  return entries.flatMap((entry) =>
    entry.isDirectory()
      ? readTree(name + "/" + entry.name)
      : [name + "/" + entry.name],
  );
}
export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "studio-local-type",
      enforce: "pre",
      transform(css, id) {
        if (id.endsWith("/@blueprint-modular/core/dist/style.css"))
          return css.replace(
            /^@import"[^"]*fonts[.]googleapis[.]com[^"]*";/,
            "",
          );
      },
    },
    {
      name: "studio-source-archive",
      resolveId(id) {
        if (id === "virtual:core-kit-a" || id === "virtual:core-kit-b")
          return "\0" + id.slice(8);
        if (id === "virtual:assets") return "\0assets";
        if (id === "virtual:studio-files") return "\0studio-files";
      },
      load(id) {
        if (id === "\0core-kit-a" || id === "\0core-kit-b") {
          const text = readFileSync("vendor/core.tgz", "base64");
          const middle = Math.floor(text.length / 2);
          return (
            "export default " +
            JSON.stringify(
              id.endsWith("-a") ? text.slice(0, middle) : text.slice(middle),
            )
          );
        }
        if (id === "\0assets")
          return (
            "export default " +
            JSON.stringify({
              ...assets(),
              cli: bundle("scripts/tool.mjs", "node"),
            })
          );
        if (id !== "\0studio-files") return;
        const names = roots.flatMap((name) =>
          name.includes(".") ? [name] : readTree(name),
        );
        return (
          "export default " +
          JSON.stringify(
            Object.fromEntries(
              names.map((name) => [name, readFileSync(resolve(name), "utf8")]),
            ),
          )
        );
      },
    },
  ],
});
