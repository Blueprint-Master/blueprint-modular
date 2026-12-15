import {build} from "esbuild";
import {writeFileSync} from "node:fs";
// Run in an isolated installation, with demo.jsx and style.css alongside.
const {outputFiles}=await build({entryPoints:["demo.jsx"],bundle:true,external:["react-plotly.js"],write:false,
  outfile:"demo.js",legalComments:"inline",minify:true,define:{"process.env.NODE_ENV":'"production"'}});
const read=ext=>outputFiles.find(o=>o.path.endsWith(ext)).text;
const html='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lire un écart · .modular</title><style>'+read(".css")+'</style></head><body><div id="app"></div><script>'+read(".js").replaceAll("</script","<\\/script")+'</script></body></html>';
writeFileSync("Mesures.html",html);
