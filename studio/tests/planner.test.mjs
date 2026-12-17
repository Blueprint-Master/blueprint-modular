import test from "node:test";
import assert from "node:assert/strict";
import { find, info, compose, plan } from "../src/planner.js";
import { core, kit, auditProduct } from "../src/engine.js";
import { names } from "@blueprint-modular/core/selection";
test("exact links across targets", () => {
  assert.equal(names.length, 188);
  assert.equal(names.filter((n) => info(n).studio.insertable).length, 152);
  assert.equal(Object.keys(kit).length, 191);
  for (const target of ["site", "app", "desktop", "extension"]) {
    const mapped = Object.values(core);
    for (let i = 0; i < mapped.length; i += 50) {
      const part = mapped.slice(i, i + 50);
      const components = part.map((k) => ({ name: "bpm." + k }));
      const p = compose({ title: "Essai", target, components });
      assert.deepEqual(auditProduct(p), []);
      assert.deepEqual(
        p.pages[0].blocks.slice(2).map((b) => core[b.type]),
        part,
      );
    }
  }
});
test("no silent substitution or execution", () => {
  for (const intent of [
    "bpm.skyMap",
    "carte",
    "bpm.something",
    "bpm.syncStatus",
    "bpm.conflictResolver",
    "payer par carte bancaire",
  ]) {
    assert.equal(plan([intent], "site").components, null, intent);
  }
  assert.equal(
    find("Question avant la réponse", "app").candidates[0].name,
    "bpm.reviewCard",
  );
  assert.equal(
    plan(["Liste à cocher", "heure mondiale"], "desktop").components.length,
    2,
  );
  for (const item of [
    { name: "bpm.skyMap" },
    { name: "bpm.x" },
    { name: "bpm.reviewCard", fields: { onReview: "eval()" } },
    { name: "bpm.reviewCard", fields: { body: 42 } },
    { name: "bpm.reviewCard", fields: { body: "" } },
    { name: "bpm.worldClock", fields: { lines: "Paris | Europe/Faux" } },
    { name: "bpm.swatchPicker", fields: { lines: "X | blue" } },
    { name: "bpm.quantityStepper", fields: { value: "-1" } },
  ]) {
    assert.throws(() =>
      compose({ title: "Projet", target: "app", components: [item] }),
    );
  }
});
import { recipes } from "../src/recipes.js";
import { essentials } from "../src/essentials.js";
test("Six assemblages utilisent les liaisons Core sur quatre cibles", () => {
  assert.equal(recipes.length, 6);
  for (const { title, components } of recipes)
    for (const target of ["app", "site", "extension", "desktop"]) {
      const p = compose({ title, target, components });
      assert.deepEqual(auditProduct(p), []);
      assert.deepEqual(
        p.pages[0].blocks.slice(2).map((b) => "bpm." + core[b.type]),
        components.map((c) => c.name),
      );
    }
});
test("Bloquer les données invalides avant export", () => {
  for (const [name, fields] of [
    ["table", { lines: "Ville | Pays\nLyon" }],
    ["colorPicker", { body: "url(test)" }],
    ["statusTracker", { value: "14" }],
    ["radioGroup", { lines: "Un\nUn" }],
    ["heatmap", { lines: "Mois | Lot\nJanvier | inconnu" }],
    ["activityFeed", { lines: "2026-02-31 | Émile | a vu | Zoé" }],
    ["qrCode", { body: "A".repeat(300) }],
    ["waterfall", { lines: "Prix | 8\nVolume | x" }],
    ["funnelChart", { lines: "Visite | 1\nEssai | 2" }],
    ["rating", { value: "12" }],
    ["treeview", { lines: "Aller | Col\nAller | col" }],
    ["treeview", { lines: "Aller | Col | Sommet" }],
    ["column", { value: "1.5" }],
    ["grid", { lines: "A | 1\na | 2", value: "2" }],
    ["grid", { value: "4" }],
    ["scrollContainer", { value: "0" }],
    ["container", { value: "-1" }],
    ["confirmModal", { title: "X".repeat(65) }],
  ]) {
    assert.throws(
      () =>
        compose({
          title: "Essai",
          target: "app",
          components: [{ name: "bpm." + name, fields }],
        }),
      undefined,
      name,
    );
  }
});
test("Le serveur décrit les champs de chaque liaison", () => {
  for (const d of Object.values(essentials)) {
    const b = info("bpm." + d.name).studio;
    assert.equal(b.mode, "essentials");
    assert.deepEqual(b.fields, d.fields);
    assert.equal(b.guidance, d.hint);
  }
});
import { brief, readPlan } from "../src/assistant.js";
test("Le fichier pour IA permet de composer sans client MCP", () => {
  for (const t of ["site", "desktop", "app", "extension"]) {
    const b = brief(t);
    assert.equal(b.controls.length, 152);
    const raw = JSON.stringify(b.example);
    assert.equal(readPlan(raw).project.target, t);
    assert.equal(readPlan("```json\n" + raw + "\n```").entries.length, 3);
    assert.throws(() => readPlan(JSON.stringify({ ...b.example, extra: "x" })));
    assert.throws(() =>
      readPlan(
        JSON.stringify({ ...b.example, components: [{ name: "bpm.skyMap" }] }),
      ),
    );
    assert.throws(() =>
      readPlan(
        JSON.stringify({ ...b.example, components: [{ name: "bpm.unknown" }] }),
      ),
    );
  }
});

test("Saisie, navigation, texte et indicateurs • limites de chaque adaptateur", () => {
  const page = (name, fields) =>
    compose({
      title: "Essai",
      target: "app",
      components: [{ name: "bpm." + name, fields }],
    });
  for (const [k, fields] of [
    ["skeleton", { value: "9" }],
    ["pagination", { value: "0" }],
    ["pagination", { value: "1.2" }],
    ["loadingBar", { value: "101" }],
    ["titleBpm", { value: "5" }],
    ["jsonViewer", { body: "[".repeat(13) + "]".repeat(13) }],
    ["jsonViewer", { body: '{"x":' }],
    ["diffViewer", { body: "x\n".repeat(101) }],
    ["breadcrumb", { lines: "X" }],
    ["breadcrumbs", { lines: "A | B\nC" }],
    ["autocomplete", { lines: "Lille\nlille" }],
  ])
    assert.throws(() => page(k, fields), undefined, k);
  for (const k of ["spinner", "spinnerDot", "skeleton", "loadingBar"]) {
    assert.equal(info("bpm." + k).studio.sampleOnly, true);
    assert.equal(plan(["bpm." + k], "app").components, null);
  }
  assert.deepEqual(
    auditProduct(page("jsonViewer", { body: '{"mesures":[1,2]}' })),
    [],
  );
  assert.deepEqual(
    auditProduct(page("pagination", { value: "3", lines: "A\nB\nC\nD" })),
    [],
  );
});


test("Editeurs et exploration : contrat des données locales sur quatre supports", () => {
  const names = ["jsonEditor", "codeEditor", "markdown", "masterDetail", "filterPanel"];
  for (const target of ["site", "app", "desktop", "extension"]) {
    const p = compose({ title: "Carnet", target, components: names.map(name => ({ name: "bpm." + name })) });
    assert.deepEqual(auditProduct(p), []);
    for (const name of names) assert.equal(info("bpm." + name).studio.sampleOnly, false);
  }
  for (const [name, fields] of [
    ["jsonEditor", { body: '{"mesures":' }],
    ["markdown", { body: "x".repeat(2001) }],
    ["markdown", { body: "![aperçu](https://example.invalid/image.png)" }],
    ["masterDetail", { lines: "Lille | Nord\nlille | France" }],
    ["masterDetail", { lines: "Lille" }],
    ["filterPanel", { lines: "Lille | France | Europe" }],
    ["filterPanel", { lines: Array.from({length: 13}, (_, i) => `Nom ${i} | Cat ${i}`).join("\n") }],
  ]) assert.throws(() => compose({title:"Essai", target:"app", components:[{name:"bpm." + name, fields}]}), undefined, name);
});

import readings from "./readings.json" with { type: "json" };
for (const target of ["app", "site", "desktop", "extension"]) {
  test("Local readings and data boundaries · " + target, () => {
    for (const [key, field, value, valid] of readings) {
      const name = "bpm." + key;
      const run = () => compose({target, title:"Essai", components:[{name, fields:{[field]:value}}]});
      assert.equal(info(name).studio.sampleOnly, ["machineStatus","sensorGrid"].includes(key));
      if (valid) assert.equal(run().pages[0].blocks[2][field], value);
      else assert.throws(run, undefined, name + " " + value);
    }
  });
}

test("relationGraph retains declared directions and rejects ambiguous links", () => {
  const links = Array.from({ length: 8 }, (_, i) => i + "|a|" + ((i + 1) % 8));
  links.push("0|b|2", "2|b|4", "4|b|6", "6|b|0");
  const graph = (lines) => compose({
    title: "Test", target: "site",
    components: [{ name: "bpm.relationGraph", fields: { lines } }],
  });
  const lines = links.join("\n");
  assert.equal(graph(lines).pages[0].blocks.at(-1).lines, lines);
  for (const bad of [
    lines + "\n1|b|3", "A|x|B\nB|y|A", "A|x|A", "A|x|B\na|x|C",
    "A|x|B\nA|y|B", "A||B", "A|x|B|C", "A|x|" + "B".repeat(49),
  ]) assert.throws(() => graph(bad), bad);
});

test("fileUploader accepts only bounded local text plans", () => {
  const read = fields => compose({ title: "Test", target: "site",
    components: [{ name: "bpm.fileUploader", fields }] });
  for (const body of ["md", "txt", "csv"])
    assert.equal(read({body, value:"64"}).pages[0].blocks.at(-1).body, body);
  for (const fields of [{body:"html"}, {body:"txt,md"}, {title:" "}, {value:"65"},
    {value:"0"}, {value:"1.2"}, {value:"1e1"}, {url:"https://example.invalid"}])
    assert.throws(() => read(fields));
});

test("bpm.image requires a local raster, independent alt and a bounded width", () => {
  const image = kit.ui_image[2].image;
  for (const target of ["site", "app", "desktop", "extension"]) {
    const run = fields => compose({target, title:"Album", components:[{name:"bpm.image", fields}]});
    assert.equal(run({image, alt:"Deux formes", value:"32"}).pages[0].blocks.at(-1).image, image);
    for (const invalid of [{image}, {alt:"  "}, {image:""}, {value:"31"}, {value:"1601"},
      {value:"3e2"}, {image:"https://example.invalid/x.png", alt:"Photo"},
      {image:image.replace("png","jpeg"),alt:"Faux JPEG"},
      {image:"data:image/png;base64,AAAA",alt:"Vide"}])
      assert.throws(() => run(invalid));
  }
});
