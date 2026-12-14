import { buildSync } from "esbuild";
import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
mkdirSync("audit", { recursive: true });
buildSync({
  alias: { "plotly.js/dist/plotly": "plotly.js" },
  entryPoints: ["audit.jsx"],
  bundle: true,
  minify: true,
  target: "chrome96",
  define: { "process.env.NODE_ENV": '"production"' },
  outfile: "audit/render.js",
});
writeFileSync(
  "audit/index.html",
  `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Tests .modular</title><link rel="stylesheet" href="core.css"><link rel="stylesheet" href="identity.css"></head><body><main data-bpm-product="modular" data-theme="light"><h1>Tests</h1><div id="host"></div></main><script src="render.js"></script><script src="axe.js"></script></body></html>`,
);
copyFileSync("node_modules/axe-core/axe.min.js", "audit/axe.js");
copyFileSync(
  require.resolve("@blueprint-modular/core/style.css"),
  "audit/core.css",
);
copyFileSync("site/dm.woff2", "audit/dm.woff2");
writeFileSync(
  "audit/identity.css",
  readFileSync("site/screen.css", "utf8").split(
    "* {\n  box-sizing: border-box;\n}\nbody,",
  )[0],
);
