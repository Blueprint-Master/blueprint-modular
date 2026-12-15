import { build } from "esbuild";
import { writeFileSync } from "node:fs";
const { outputFiles } = await build({
  entryPoints: ["demo.tsx"],
  outfile: "demo.js",
  bundle: true,
  jsx: "automatic",
  write: false,
  minify: true,
  legalComments: "inline",
  define: { "process.env.NODE_ENV": '"production"' },
});
const read = (ext) => outputFiles.find((o) => o.path.endsWith(ext)).text;
const html =
  '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lisbonne · .modular</title><style>' +
  read(".css") +
  '</style></head><body><div id="app"></div><script>' +
  read(".js").replaceAll("</script", "<\\/script") +
  "</script></body></html>";
writeFileSync("Lisbonne.html", html);
