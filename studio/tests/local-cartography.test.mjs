import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-cartography-93.json", import.meta.url), "utf8"));
const fields = {
  title: "Plan de l’atelier",
  body: "Repères fournis · coordonnées locales",
  value: "420",
  lines: "entree | Entrée | -32 | 18\npresse | Presse | 12 | 8\nreliure | Reliure | 35 | -16",
};

for (const target of frozen.criteria.targets) {
  const request = data => ({ target, title: "Cartographie locale", components: [{ name: "bpm.cartographicMap", fields: data }] });
  test(target + " · cartographicMap conserve le composant Core et le plan", () => {
    assert.equal(typeof bpm.cartographicMap, "function");
    const link = info("bpm.cartographicMap").studio;
    assert.ok(link.insertable && !link.sampleOnly);
    assert.equal(link.operationalContract, "local-supplied-vector-points-v1");
    assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
    assert.ok(check(request(fields)).valid);
    const block = compose(request(fields)).pages[0].blocks.at(-1);
    assert.equal(block.type, "ui_cartographicMap");
    for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
    for (const key of ["url", "tileUrl", "wms", "gps", "endpoint", "fetch", "onConnect"])
      assert.throws(() => check(request({ ...fields, [key]: "x" })));
  });
}

test("cartographicMap refuse points ambigus, non finis, dupliqués ou hors bornes", () => {
  const invalid = [
    { ...fields, value: "279" },
    { ...fields, lines: "a | A | NaN | 0" },
    { ...fields, lines: "a | A | 1000001 | 0" },
    { ...fields, lines: "a | A | 0 | 0\na | B | 1 | 1" },
    { ...fields, lines: "a | A | 0 | 0 | #112233" },
  ];
  for (const candidate of invalid)
    assert.throws(() => check({ target: "app", title: "Carte", components: [{ name: "bpm.cartographicMap", fields: candidate }] }));
});

test("le protocole gelé conserve choix, abstentions et contre-exemples", () => {
  let falsePositives = 0;
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
    if (row.candidate.action === "unmatched" && result.components) falsePositives += 1;
  }
  assert.equal(falsePositives, frozen.criteria.unsafeFalsePositives);
});
