import { buildSync } from "esbuild";
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync,
} from "node:fs";
import { createHash } from "node:crypto";
import {
  compileIdentity,
  identityExample,
} from "@blueprint-modular/core/foundations";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const f = compileIdentity({
  ...identityExample,
  fonts: { heading: "DM Sans", body: "DM Sans", numbers: "DM Sans" },
});
const html =
  '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="script-src &apos;self&apos;; object-src &apos;none&apos;; connect-src &apos;none&apos;"><title>.modular</title><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="screen.css"></head><body><div id="app"></div><script src="screen.js"></script><script src="check.js"></script></body></html>';
const js = buildSync({
  entryPoints: ["surface.jsx"],
  bundle: true,
  minify: true,
  target: "chrome96",
  define: { "process.env.NODE_ENV": '"production"' },
  write: false,
}).outputFiles[0].contents;
const resources = {
  "index.html": html,
  "screen.js": js,
  "screen.css":
    f.css +
    "\n" +
    read(require.resolve("@blueprint-modular/core/portable.css"), "utf8") +
    "\n" +
    read("theme.css", "utf8"),
  "check.js": read("check.js"),
  "dm.woff2": read(
    "node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  ),
  "NOTICE.txt": [
    "react/LICENSE",
    "react-dom/LICENSE",
    "scheduler/LICENSE",
    "@blueprint-modular/core/LICENSE",
    "@blueprint-modular/core/NOTICE",
    "@fontsource-variable/dm-sans/LICENSE",
  ]
    .map((k) => read("node_modules/" + k, "utf8"))
    .join("\n"),
};
const digest = Object.fromEntries(
  Object.entries(resources).map(([k, b]) => [
    k,
    createHash("sha256").update(b).digest("hex"),
  ]),
);
for (const folder of ["site", "extension", "desktop", "android/assets"]) {
  mkdirSync(folder, { recursive: true });
  for (const [k, b] of Object.entries(resources)) write(folder + "/" + k, b);
}
write("manifest.sha256.json", JSON.stringify(digest, null, 2));
write(
  "extension/manifest.json",
  JSON.stringify(
    {
      name: "Modular · Épreuve",
      version: "0.4.1",
      manifest_version: 3,
      action: { default_popup: "index.html" },
    },
    null,
    2,
  ),
);
console.log("Shared runtime", digest["screen.js"]);
