import { buildSync } from "esbuild";
import { readFileSync as read } from "node:fs";
export function bundle(entry, platform = "browser") {
  return buildSync({
    entryPoints: [entry],
    write: false,
    bundle: true,
    target: "es2022",
    platform,
    format: platform === "node" ? "esm" : "iife",
    minify: true,
    define: { "process.env.NODE_ENV": '"production"' },
  }).outputFiles[0].text;
}
export function assets() {
  return {
    js: bundle("src/boot.jsx"),
    coreCss: read(
      "node_modules/@blueprint-modular/core/dist/style.css",
      "utf8",
    ).replace(/^@import"[^"]*fonts[.]googleapis[.]com[^"]*";/, ""),
    css:
      read("src/core-utilities.css", "utf8") +
      "\n" +
      read("src/product.css", "utf8") +
      read("src/analysis.css", "utf8") +
      "\n" +
      read("node_modules/@blueprint-modular/core/dist/portable.css", "utf8"),
    icons: JSON.parse(read("src/icons.json")),
    license:
      [
        "@blueprint-modular/core/NOTICE",
        "@blueprint-modular/core/LICENSE",
        "@fontsource-variable/dm-sans/LICENSE",
        "lucide-react/LICENSE",
        "react/LICENSE",
        "react-dom/LICENSE",
        "scheduler/LICENSE",
        "fflate/LICENSE",
      ]
        .map((p) => p + "\n" + read("node_modules/" + p, "utf8"))
        .join("\n\n") +
      "\nVérifier les droits de diffusion des polices ajoutées au projet.\n",
  };
}
