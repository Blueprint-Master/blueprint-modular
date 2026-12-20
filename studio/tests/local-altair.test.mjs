import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-altair-64.json", import.meta.url), "utf8"));
const fields = {
  title: "Production de l’atelier",
  body: "bar",
  value: "360",
  lines: "Lundi | 18\nMardi | 24\nMercredi | 21\nJeudi | 32",
};

for (const target of frozen.criteria.targets) {
  test(target + " · altairChart conserve le composant Core et le plan", () => {
    assert.equal(typeof bpm.altairChart, "function");
    const link = info("bpm.altairChart").studio;
    assert.ok(link.insertable && !link.sampleOnly);
    assert.equal(link.operationalContract, "local-restricted-vegalite-v1");
    assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
    const request = { target, title: "Altair local", components: [{ name: "bpm.altairChart", fields }] };
    assert.ok(check(request).valid);
    const block = compose(request).pages[0].blocks.at(-1);
    assert.equal(block.type, "ui_altairChart");
    for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
  });
}

test("altairChart refuse toute capacité hors du sous-ensemble local", () => {
  const request = data => ({ target: "app", title: "Altair local", components: [{ name: "bpm.altairChart", fields: data }] });
  for (const data of [
    { ...fields, body: "area" },
    { ...fields, value: "239" },
    { ...fields, value: "601" },
    { ...fields, lines: "A | 1" },
    { ...fields, lines: "A | 1\na | 2" },
    { ...fields, lines: "A | NaN\nB | 2" },
    { ...fields, lines: "A | 1000000001\nB | 2" },
    { ...fields, iframeSrc: "https://example.invalid/chart" },
    { ...fields, url: "https://example.invalid/data.json" },
    { ...fields, transform: "datum.value * 2" },
  ]) assert.throws(() => check(request(data)));
});

test("le rendu Core du sous-ensemble Altair est un SVG local, pas un conteneur fictif", () => {
  const spec = {
    title: fields.title,
    mark: "bar",
    data: { values: [{ label: "Lundi", value: 18 }, { label: "Mardi", value: 24 }] },
    encoding: {
      x: { field: "label", type: "nominal" },
      y: { field: "value", type: "quantitative" },
    },
  };
  const html = renderToStaticMarkup(bpm.altairChart({ spec, height: 360 }));
  assert.match(html, /<svg/);
  assert.match(html, /<rect/);
  assert.doesNotMatch(html, /<iframe|https?:\/\/|vega-embed/i);
  assert.doesNotMatch(html, /Passez <code>spec/);
});

test("le rendu Core s'abstient sur une spécification distante ou exécutable", () => {
  for (const spec of [
    {
      mark: "bar",
      data: { url: "https://example.invalid/data.json" },
      encoding: { x: { field: "label", type: "nominal" }, y: { field: "value", type: "quantitative" } },
    },
    {
      mark: "bar",
      data: { values: [{ label: "A", value: 1 }, { label: "B", value: 2 }] },
      transform: [{ calculate: "datum.value * 2", as: "value" }],
      encoding: { x: { field: "label", type: "nominal" }, y: { field: "value", type: "quantitative" } },
    },
  ]) {
    const html = renderToStaticMarkup(bpm.altairChart({ spec, height: 360 }));
    assert.match(html, /data-status="abstain"/);
    assert.doesNotMatch(html, /<svg|<iframe|https?:\/\//i);
  }
});

test("le protocole gelé conserve sélections, refus et contre-exemples", () => {
  let falsePositives = 0;
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
    if (row.candidate.action === "ready" && !row.id.includes("counterexample"))
      assert.ok(result.components, row.id);
    if (row.candidate.action === "unmatched" && result.components) falsePositives += 1;
  }
  assert.equal(falsePositives, frozen.criteria.unsafeFalsePositives);
});
