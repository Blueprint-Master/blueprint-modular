import { bpm as essential } from "@blueprint-modular/core/essentials";
import { bpm as portable } from "@blueprint-modular/core/portable";
import { portableKit } from "../src/portableKit.js";
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { unzipSync, strFromU8 } from "fflate";
import {
  applyStyle,
  blank,
  sample,
  block,
  kit,
  targets,
  auditProduct,
  validate,
  fromDataset,
  sheet,
  families,
  palettes,
  core,
} from "../src/engine.js";
import { assets, bundle } from "../scripts/assets.mjs";
import { produce, archive } from "../src/pack.js";
import reference from "../src/reference.js";
const a = assets();
const src = buildSync({
  stdin: {
    contents: `import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';import {Product} from './src/Product.jsx';import {bpm} from '@blueprint-modular/core/artifact';export {bpm};export const render=(p,id)=>renderToStaticMarkup(<Product p={p} screen={id} onGo={()=>{}} store={{get:()=>null}}/>);`,
    loader: "jsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: "node",
  write: false,
  format: "cjs",
}).outputFiles[0].text;
const unit = { exports: {} };
Function(
  "module",
  "exports",
  "require",
  src,
)(unit, unit.exports, createRequire(import.meta.url));
const { render, bpm } = unit.exports;
for (const target of Object.keys(targets))
  for (const en of [false, true])
    test(
      target +
        " · " +
        (en ? "EN" : "FR") +
        " · rendu, compilation et relecture",
      () => {
        const p = sample(target, en);
        assert.deepEqual(auditProduct(p), []);
        for (const page of p.pages) {
          const html = render(p, page.id);
          assert.ok(html.includes("<main"));
          assert.doesNotMatch(html, /NaN|undefined/);
        }
        const files = unzipSync(archive(produce(p, target, a)));
        assert.deepEqual(JSON.parse(strFromU8(files["project.json"])), p);
        assert.ok(strFromU8(files["product.css"]).includes(sheet(p)));
        assert.equal(strFromU8(files["product.js"]), a.js);
        assert.equal(Boolean(files["extension-frame.js"]), target === "extension");
        if (target === "extension") {
          assert.match(strFromU8(files["index.html"]), /src="\.\/extension-frame\.js"/);
          const css = strFromU8(files["product.css"]);
          assert.ok(css.includes("body{width:370px;max-width:100%}"));
          assert.ok(css.includes("@media(min-width:320px){html[data-bpm-native-extension]{max-width:100%}}"));
          assert.match(strFromU8(files["extension-frame.js"]), /location\.protocol==="chrome-extension:"/);
          const m = JSON.parse(strFromU8(files["manifest.json"]));
          assert.equal(m.manifest_version, 3);
          assert.ok(files[m.action.default_popup]);
          assert.ok(!m.permissions);
          assert.ok(!m.host_permissions);
          const guide = strFromU8(files["LISEZ-MOI.md"]);
          assert.match(guide, /même profil et le même dossier/);
          assert.match(guide, /exports HTML et les autres installations ont leur propre stockage/);
          assert.doesNotMatch(a.js, /\beval\(|new Function\(/);
        }
        if (target === "app" || target === "desktop") {
          const m = JSON.parse(strFromU8(files["app.webmanifest"]));
          for (const icon of m.icons) assert.equal(files[icon.src][0], 137);
          new Function(strFromU8(files["sw.js"]));
        }
      },
    );
for (const type of Object.keys(kit))
  test("bloc · " + type, () => {
    const p = sample(),
      x = block(type);
    if ("to" in x) x.to = p.pages[1].id;
    if (type === "picture") {
      x.image = "data:image/png;base64," + a.icons[192];
      x.alt = "Icone";
    }
    p.pages[0].blocks = [block("mast"), block("text"), x];
    assert.deepEqual(auditProduct(p), []);
    const html = render(p, p.pages[0].id);
    assert.ok(html.includes('class="' + type + '"'));
    assert.doesNotMatch(html, /NaN|undefined/);
    if (core[type]) {
      assert.equal(
        typeof (
          type.startsWith("ui_")
            ? essential
            : Object.hasOwn(portableKit, type)
              ? portable
              : bpm
        )[core[type]],
        "function",
      );
      if (type !== "undoNotice" && Object.hasOwn(portableKit, type))
        assert.match(html, /bpm-portable/);
    }
  });
test("référence indexée et familles locales", () => {
  assert.equal(new Set(reference.map((d) => d[0])).size, 188);
  for (const name of Object.values(core))
    assert.ok(reference.some((d) => d[0] === name));
  for (const font of families.slice(0, -2))
    assert.equal(
      (sheet({ ...sample(), font, body: font }).match(/@font-face/g) || [])
        .length,
      font === "DM Sans" ? 1 : 4,
    );
});
test("contrastes, partage de charte et écrans vierges", () => {
  for (const colors of Object.values(palettes)) {
    const p = { ...sample(), colors },
      q = blank("extension", p);
    assert.deepEqual(auditProduct(q), []);
    assert.deepEqual(applyStyle(sample(), p).colors, colors);
  }
});
test("rejet des liens cassés, des couleurs et des mesures invalides", () => {
  const p = sample();
  p.pages[0].blocks[1].to = "absent";
  p.colors[0] = p.colors[1];
  p.pages[0].blocks.push(
    block("metric", { value: "?" }),
    block("external", { body: "javascript:void(0)" }),
  );
  assert.equal(auditProduct(p).length, 4);
  assert.throws(() => produce(p, "html", a));
});
test("le contenu importé ne ferme pas la balise de données", () => {
  const p = sample();
  p.name = "</title><script>alert(1)</script>";
  p.pages[0].blocks[1].title = "</script><img src=x>";
  const html = produce(p, "html", a);
  assert.equal(html.match(/<\/script>/gi).length, 2);
  assert.ok(!html.includes("<img src=x>"));
  assert.deepEqual(
    JSON.parse(html.split('id="spec">')[1].split("</script>")[0]),
    p,
  );
});
test("schéma, références et images invalides", () => {
  for (const change of [
    (p) => (p.font = "bad"),
    (p) => (p.colors[0] = "red"),
    (p) => p.pages.push(p.pages[0]),
    (p) =>
      p.pages[0].blocks.push(block("picture", { image: "data:text/html,x" })),
    (p) => (p.pages[0].blocks[0].type = "constructor"),
  ]) {
    let p = sample();
    change(p);
    assert.throws(() => validate(p));
  }
});
test("les absences restent visibles", () => {
  const d = {
    title: "Test",
    fields: [{ key: "a", label: "a" }],
    rows: [{ a: null }],
    valueKey: "a",
  };
  assert.throws(() => fromDataset(d, "lineChart"));
  assert.match(fromDataset(d, "table").lines, /—/);
});
test("moteur autonome, compilation CLI et six outils MCP en stdio", () => {
  const dir = mkdtempSync(tmpdir() + "/modular-");
  try {
    writeFileSync(dir + "/modular.mjs", bundle("scripts/tool.mjs", "node"));
    writeFileSync(dir + "/assets.json", JSON.stringify(a));
    function call(args, input = "") {
      const r = spawnSync(process.execPath, ["modular.mjs", ...args], {
        cwd: dir,
        input,
        encoding: "utf8",
      });
      assert.equal(r.status, 0, r.stderr.slice(-1000));
      return r.stdout;
    }
    const p = JSON.parse(call(["create", "app"]));
    writeFileSync(dir + "/p.json", JSON.stringify(p));
    assert.deepEqual(JSON.parse(call(["audit", "p.json"])), []);
    call(["build", "p.json", "a.zip"]);
    assert.ok(unzipSync(readFileSync(dir + "/a.zip"))["index.html"]);
    const lines = [
      ["initialize", {}],
      ["tools/list", {}],
      ...[
        "list_blocks",
        "create_project",
        "lookup_bpm",
        "audit_project",
        "design_tokens",
        "product_identity",
      ].map((name) => [
        "tools/call",
        { name, arguments: { target: "site", project: p, query: "metric" } },
      ]),
    ];
    const res = call(
      ["mcp"],
      lines
        .map(([method, params], id) =>
          JSON.stringify({ jsonrpc: "2.0", id, method, params }),
        )
        .join("\n") + "\n",
    )
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l));
    assert.equal(res.length, 8);
    assert.equal(res[1].result.tools.length, 13);
    for (const r of res) assert.ok(r.result && !r.result.isError);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("Une page composée conserve le titre et masque seulement son doublon", () => {
  const p = blank("app", sample("app"));
  p.pages[0].blocks[1].title = p.name;
  assert.match(render(p), /<section hidden="" class="mast">/);
  assert.match(render(p), /<h1>Sans titre<\/h1>/);
  p.pages[0].blocks[1].title = "Le détail";
  assert.doesNotMatch(render(p), /<section hidden="" class="mast">/);
});

test("syncStatus · simulation FR/EN et reprise du format historique", () => {
  const cases = [
    ["local", "Sur cet appareil", "On this device"],
    ["queued", "En attente de synchronisation", "Waiting to sync"],
    ["syncing", "Synchronisation…", "Syncing…"],
    ["synced", "Synchronisé", "Synced"],
    ["failed", "Échec de synchronisation", "Sync failed"],
  ];
  for (const en of [false, true]) {
    const p = sample("app", en);
    const item = block("syncStatus");
    p.pages[0].blocks = [item];
    for (const [state, fr, english] of cases) {
      item.state = state;
      const html = render(p, p.pages[0].id);
      assert.ok(html.includes('role="status">' + (en ? english : fr) + "</span>"));
      assert.ok(html.includes(en ? "no connected service" : "aucun service connecté"));
      assert.doesNotMatch(html, /Réessayer|Retry/);
    }
    delete item.state;
    const before = JSON.stringify(p);
    assert.ok(render(validate(p), p.pages[0].id).includes(en ? cases[0][2] : cases[0][1]));
    assert.equal(JSON.stringify(p), before);
    for (const state of ["", "synced ", "SYNCED", "constructor", null, 1, false]) {
      item.state = state;
      assert.throws(() => validate(p), /Simulation sans service/);
    }
  }
});
