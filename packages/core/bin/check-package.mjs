/** Exercise the package by its public exports, also from a clean installation. */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { bpm } from "@blueprint-modular/core";
import { bpm as essentials } from "@blueprint-modular/core/essentials";
import { bpm as portable } from "@blueprint-modular/core/portable";
import { ProductShell } from "@blueprint-modular/core/shell";
import {
  compileIdentity,
  identityExample,
} from "@blueprint-modular/core/foundations";

for(const [name,component] of Object.entries({...portable,...essentials})){
  assert.equal(component({}).type, bpm[name]({}).type, name + " must use the same component");
}
const require = createRequire(import.meta.url);
const {
  version,
  components,
} = require("@blueprint-modular/core/catalogue.json");
assert.equal(version, require("../package.json").version);
const names = components.map((x) => x.name.slice(4)).sort();
assert.deepEqual(names, Object.keys(bpm).sort());
assert.ok(names.length && names.every((k) => typeof bpm[k] === "function"));
for (const x of components) {
  assert.ok(x.props && x.example && x.semantics.agentGuidance.use, x.name);
}
for (const path of ["shell.css", "style.css", "complete.css", "portable.css"]) {
  assert.ok(
    readFileSync(require.resolve("@blueprint-modular/core/" + path)).length,
  );
}
// An optional peer imported at the top of a chunk is required in practice: webpack
// refuses to build a project without it. It belongs in an import() inside a try.
const optional = Object.keys(require("../package.json").peerDependenciesMeta);
const dist = fileURLToPath(new URL("../dist/", import.meta.url));
for (const file of readdirSync(dist).filter((name) => name.endsWith(".mjs"))) {
  const code = readFileSync(join(dist, file), "utf8");
  for (const peer of optional)
    assert.ok(!new RegExp(`(from|import)\\s*["']${peer}["'/]`).test(code), `${file} imports ${peer} statically`);
}
// Without Tailwind in the project, complete.css alone must dress what the table and metric render.
const complete = readFileSync(require.resolve("@blueprint-modular/core/complete.css"), "utf8");
for (const markup of [bpm.table({ columns: [{ key: "a", label: "A" }], data: [{ a: 1 }] }), bpm.input({ label: "A" })].map(renderToStaticMarkup))
  for (const name of markup.matchAll(/class="([^"]*)"/g))
    for (const utility of name[1].split(/\s+/).filter((c) => /^(w-full|border|p[xy]?-\d+|text-(sm|left|right)|rounded|flex)$/.test(c)))
      assert.ok(complete.includes(`.${utility}{`), utility + " is missing from complete.css");
const shell = createElement(
  ProductShell,
  {
    title: "Atlas",
    locale: "fr",
    items: [{ key: "home", label: "Accueil" }],
    currentItem: "home",
    onNavigate: () => {},
  },
  bpm.button({ children: "Configurer" }),
);
assert.match(renderToStaticMarkup(shell), /Configurer/);
const dir = mkdtempSync(join(tmpdir(), "bpm-verify-"));
try {
  const call = (expected, ...args) => {
    const r = spawnSync(
      process.execPath,
      [fileURLToPath(new URL("./bpm-identity.mjs", import.meta.url)), ...args],
      { cwd: dir, encoding: "utf8" },
    );
    assert.equal(r.status, expected, r.stderr);
    return r.stdout;
  };
  const put = (data) => writeFileSync(join(dir, "source.json"), data);
  put(call(0, "init"));
  call(0, "check", "source.json");
  call(0, "build", "source.json", "out");
  const result = compileIdentity(identityExample);
  assert.equal(
    readFileSync(join(dir, "out/foundations.css"), "utf8"),
    result.css + "\n",
  );
  for (const [path, xml] of Object.entries(result.android)) {
    assert.equal(readFileSync(join(dir, "out/res", path), "utf8"), xml);
  }
  call(2, "build", "source.json", "out");
  put(
    JSON.stringify({
      ...identityExample,
      dark: { ...identityExample.dark, accent: identityExample.dark.surface },
    }),
  );
  call(1, "check", "source.json");
  call(1, "build", "source.json", "invalid");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(
  "Core",
  version,
  "· catalogue, exports, SSR, CSS, CLI and Android resources verified ·",
  names.length,
  "components",
);
