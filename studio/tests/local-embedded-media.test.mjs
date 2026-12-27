import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";
import { localMedia } from "../src/localMedia.js";
import { produce } from "../src/pack.js";
import { pdf } from "../src/mediaSamples.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-embedded-media-63.json", import.meta.url), "utf8"));
const fixtures = {
  pdfViewer: { title: "Rapport de démonstration", media: pdf, value: "480" },
  map: { title: "Atelier central", value: "360", lines: "48.8566 | 2.3522" },
};

for (const target of frozen.criteria.targets) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Média local", components: [{ name, fields: data }] });
    test(target + " · " + kind + " conserve le composant Core et le plan", () => {
      assert.equal(typeof bpm[kind], "function");
      const link = info(name).studio;
      assert.ok(link.insertable && !link.sampleOnly);
      assert.match(link.operationalContract, /^local-supplied-/);
      assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
      assert.ok(check(request(fields)).valid);
      const block = compose(request(fields)).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
      for (const key of ["url", "endpoint", "download", "ocr", "tileUrl", "gps", "geocode", "routing", "traffic"])
        assert.throws(() => check(request({ ...fields, [key]: "https://example.invalid" })), key);
    });
  }
}

test("le PDF local est structurel, borné et sans action embarquée connue", () => {
  assert.ok(localMedia("ui_pdfViewer", pdf));
  const active = "data:application/pdf;base64," + btoa("%PDF-1.4\n1 0 obj<</OpenAction 2 0 R>>endobj\n%%EOF");
  const cases = [
    { ...fixtures.pdfViewer, media: "https://example.invalid/report.pdf" },
    { ...fixtures.pdfViewer, media: "data:text/plain;base64,JVBERi0=" },
    { ...fixtures.pdfViewer, media: "data:application/pdf;base64,AAAA" },
    { ...fixtures.pdfViewer, media: active },
    { ...fixtures.pdfViewer, value: "279" },
    { ...fixtures.pdfViewer, value: "801" },
  ];
  for (const fields of cases)
    assert.throws(() => check({ target: "app", title: "PDF", components: [{ name: "bpm.pdfViewer", fields }] }));
});

test("le repère local refuse coordonnées absentes, hors bornes ou multiples", () => {
  for (const fields of [
    { ...fixtures.map, value: "279" },
    { ...fixtures.map, lines: "" },
    { ...fixtures.map, lines: "91 | 2" },
    { ...fixtures.map, lines: "48 | 181" },
    { ...fixtures.map, lines: "48 | 2\n49 | 3" },
  ]) assert.throws(() => check({ target: "app", title: "Carte", components: [{ name: "bpm.map", fields }] }));
});

test("le rendu Core du repère local ne charge ni iframe ni réseau", () => {
  const html = renderToStaticMarkup(bpm.map({ lat: 48.8566, lng: 2.3522, height: 360, baseLayer: false }));
  assert.doesNotMatch(html, /<iframe|https?:\/\//i);
  assert.match(html, /data-base-layer="none"/);
  assert.match(html, /48\.85660, 2\.35220/);
});

test("la visionneuse Core isole le PDF local", () => {
  const html = renderToStaticMarkup(bpm.pdfViewer({ src: pdf, title: "Rapport", height: 480 }));
  assert.match(html, /^<iframe /);
  assert.match(html, /src="data:application\/pdf;base64,/);
  assert.match(html, /sandbox=""/);
  assert.match(html, /referrerPolicy="no-referrer"/);
  assert.match(html, /loading="lazy"/);
});

test("l’extension empaquette les octets distincts sans recopier la liaison dans le projet", () => {
  const title = "Même intitulé";
  const variant = "data:application/pdf;base64," + btoa(atob(pdf.split(",")[1]) + "\n");
  const project = compose({ target: "extension", title, components: [
    { name: "bpm.pdfViewer", fields: { ...fixtures.pdfViewer, title } },
    { name: "bpm.pdfViewer", fields: { ...fixtures.pdfViewer, title, media: variant } },
  ] });
  const assets = { css: "", js: "", license: "" };
  const unpack = html => JSON.parse(html.match(/<script type="application\/json" id="spec">([^<]+)<\/script>/)[1]);
  const files = produce(project, "extension", assets);
  const documents = Object.keys(files).filter(name => name.endsWith(".pdf"));
  assert.equal(documents.length, 2);
  assert.notEqual(documents[0], documents[1]);
  const media = [pdf, variant];
  const blocks = p => p.pages[0].blocks.filter(b => b.type === "ui_pdfViewer");
  for (const [index, document] of documents.entries()) {
    assert.deepEqual(Buffer.from(files[document]), Buffer.from(media[index].split(",")[1], "base64"));
    assert.equal(blocks(unpack(files["index.html"]))[index].packagedPdf, document);
    assert.ok(!Object.hasOwn(blocks(JSON.parse(files["project.json"]))[index], "packagedPdf"));
    assert.ok(!Object.hasOwn(blocks(unpack(produce(project, "html", assets)))[index], "packagedPdf"));
  }
  assert.ok(!Object.keys(produce(project, "site", assets)).some(name => name.endsWith(".pdf")));
  const manifest = JSON.parse(files["manifest.json"]);
  assert.equal(manifest.manifest_version, 3);
  assert.ok(!manifest.permissions && !manifest.host_permissions && !manifest.web_accessible_resources);
});

test("le protocole gelé conserve sélections, refus et contre-exemples", () => {
  let falsePositives = 0;
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
    if (row.candidate.action === "ready" && !row.id.includes("counterexample"))
      assert.ok(result.components, row.id);
    if (["unmatched", "integrate"].includes(row.candidate.action) && result.components) falsePositives += 1;
  }
  assert.equal(falsePositives, frozen.criteria.unsafeFalsePositives);
});
