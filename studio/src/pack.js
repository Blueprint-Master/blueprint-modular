import { compileIdentity } from "@blueprint-modular/core/foundations";
import {
  auditProduct,
  sheet,
  tokens,
  identity,
  faces,
  mode,
} from "./engine.js";
import { zipSync, strToU8 } from "fflate";
export const json = (o) => JSON.stringify(o, null, 2);
const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function pwaShortName(name) {
  const maxLength = 12;
  if (name.length <= maxLength || typeof Intl.Segmenter !== "function") return name;
  const segments = new Intl.Segmenter("und", { granularity: "grapheme" }).segment(name);
  return Array.from(segments, ({ segment }) => segment).slice(0, maxLength).join("");
}
export function designFiles(p) {
  const t = compileIdentity(identity(p));
  return {
    "tokens.css": sheet(p),
    "tokens.json": json(tokens(p)),
    "identity.json": json(t.identity),
    "foundations.css": faces(p) + t.css,
    "variables.json": json(t.variables),
    ...Object.fromEntries(
      Object.entries(t.android).map(([k, v]) => ["res/" + k, v]),
    ),
  };
}
export function produce(p, format, assets) {
  const errors = auditProduct(p);
  if (errors.length) throw Error(errors.map((x) => x.msg).join(" · "));
  if (![p.body, p.font, p.numbers].includes("Import")) {
    p = { ...p };
    delete p.custom;
  }
  const single = format === "html",
    ext = format === "extension",
    pwa = ["app", "desktop"].includes(format);
  const documents = {};
  const runtime = ext ? {
    ...p,
    pages: p.pages.map((page, pageIndex) => ({
      ...page,
      blocks: page.blocks.map((block, blockIndex) => {
        if (block.type !== "ui_pdfViewer") return block;
        const path = `documents/${pageIndex + 1}-${blockIndex + 1}.pdf`;
        const base64 = block.media.slice("data:application/pdf;base64,".length);
        documents[path] = Uint8Array.from(atob(base64), char => char.charCodeAt(0));
        return { ...block, packagedPdf: path };
      }),
    })),
  } : p;
  const css =
    (assets.coreCss || "") +
    sheet(p) +
    "\n" +
    assets.css +
    (ext
      ? "\nbody{width:370px;max-width:100%}html[data-bpm-native-extension]{width:370px}" +
        "@media(min-width:320px){html[data-bpm-native-extension]{max-width:100%}}"
      : "");
  const markup =
    '<!doctype html><html lang="' +
    p.lang +
    '" data-bpm-product="' +
    identity(p).id +
    (p.follow ? "" : '" data-theme="' + mode(p)) +
    '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>' +
    escape(p.name) +
    '</title><meta name="theme-color" content="' +
    p.colors[1] +
    '">' +
    (pwa ? '<link rel="manifest" href="./app.webmanifest">' : "") +
    (ext ? '<script src="./extension-frame.js"></script>' : "") +
    (single
      ? "<style>" + css + "</style>"
      : '<link rel="stylesheet" href="./product.css">') +
    '</head><body><div id="product"></div><script type="application/json" id="spec">' +
    JSON.stringify(runtime).replaceAll("<", "\\u003c") +
    "</script>" +
    (single
      ? "<script>" +
        assets.js.replace(/<\/script/gi, "<\\/script") +
        "</script>"
      : '<script src="./product.js"></script>') +
    "</body></html>";
  if (single)
    return markup.replace(
      "</body>",
      '<template id="licenses">' +
        escape(assets.license) +
        "</template></body>",
    );
  const files = {
    "index.html": markup,
    ...documents,
    "product.js": assets.js,
    "product.css": css,
    "project.json": json(p),
    ...designFiles(p),
    "NOTICE.txt": assets.license,
    "LISEZ-MOI.md":
      "# " +
      p.name +
      "\n\n" +
      (ext
        ? "Décompresser. Dans chrome://extensions en mode développeur, charger le dossier contenant manifest.json. Aucune permission demandée. Pour retrouver les saisies de cette extension décompressée, garder le même profil et le même dossier. Les exports HTML et les autres installations ont leur propre stockage."
        : pwa
          ? "Servir ce dossier en HTTPS ou sur localhost. Après le premier chargement et l’activation du service worker, installer depuis le navigateur si disponible."
          : "Servir ce dossier par HTTP ou ouvrir index.html.") +
      "\n\nLes données de saisie restent dans ce navigateur. Les exemples sont à remplacer avant diffusion. Pour modifier ce produit, rouvrir project.json dans .modular. Les jetons CSS sont également dans product.css. identity.json décrit les deux modes. Charger foundations.css puis placer data-bpm-product avec la valeur id de ce fichier sur le conteneur. Les ressources Android de res contiennent couleurs et dimensions. Installer les polices natives séparément. Vérifier les droits des médias et polices avant redistribution.\n",
  };
  if (ext) {
    // The native Chrome action window derives its initial size from content.
    // Provide an intrinsic size while Chrome negotiates the popup, then
    // respect the client area, which excludes any vertical scrollbar.
    files["extension-frame.js"] =
      'if(location.protocol==="chrome-extension:")document.documentElement.setAttribute("data-bpm-native-extension","");';
    files["manifest.json"] = json({
      manifest_version: 3,
      version: "1.0.0",
      name: p.name,
      action: { default_popup: "index.html", default_title: p.name },
    });
  }
  if (pwa) {
    files["app.webmanifest"] = json({
      name: p.name,
      short_name: pwaShortName(p.name),
      id: "./",
      start_url: "./",
      display: "standalone",
      background_color: p.colors[1],
      theme_color: p.colors[0],
      icons: [192, 512].map((size) => ({
        src: "icon-" + size + ".png",
        sizes: size + "x" + size,
        type: "image/png",
      })),
    });
    for (const size of [192, 512])
      files["icon-" + size + ".png"] = Uint8Array.from(
        atob(assets.icons[size]),
        (c) => c.charCodeAt(0),
      );
    // Version the actual precache, including both PNGs. This synchronous
    // change detector is not an integrity check. Visit both UTF-16 code
    // units of supplementary characters and delimit each resource by length.
    const paths = ["index.html", "product.js", "product.css", "icon-192.png",
      "icon-512.png", "app.webmanifest"];
    let left = 0x811c9dc5, right = 5381;
    function mix(value) {
      left = Math.imul(left ^ value, 16777619);
      right = (Math.imul(right, 33) + value) | 0;
    }
    for (const path of paths) {
      const file = files[path];
      mix(file.length);
      if (typeof file === "string") {
        for (let i = 0; i < file.length; i++) mix(file.charCodeAt(i));
      } else {
        for (const byte of file) mix(byte);
      }
    }
    const version = (left >>> 0).toString(16) + "." + (right >>> 0).toString(16);
    // A parent scope may have children such as /-annexe/. Never delete
    // caches by prefix alone, even when upgrading the previous naming scheme.
    files["sw.js"] =
      `const scope=self.registration.scope,legacy='modular-'+scope+'-';
const base='modular-v2:'+encodeURIComponent(scope)+':',name=base+'${version}';
const urls=${JSON.stringify(["./", ...paths])}.map(s=>new URL(s,scope).href);
const oldVersion=s=>String(Number(s)|0)===s;
const owned=k=>(k.startsWith(base)&&/^[a-f0-9]{1,8}[.][a-f0-9]{1,8}$/.test(k.slice(base.length)))||
  (k.startsWith(legacy)&&oldVersion(k.slice(legacy.length)));
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(urls.map(url=>new Request(url,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==name&&owned(k)).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&urls.includes(e.request.url))e.respondWith(caches.open(name).then(c=>c.match(e.request)).then(v=>v||fetch(e.request)))})`;
  }
  return files;
}
export function archive(files) {
  return zipSync(
    Object.fromEntries(
      Object.entries(files).map(([k, v]) => [
        k,
        [
          typeof v === "string" ? strToU8(v) : v,
          { mtime: new Date(2026, 0, 1) },
        ],
      ]),
    ),
  );
}
