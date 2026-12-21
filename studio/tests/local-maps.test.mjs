import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-maps-61.json", import.meta.url), "utf8"));
const fixtures = {
  mapView: {
    title: "Repères de l’étude", body: "geographic", value: "380",
    lines: "marker | atelier | Atelier | #2f7d68 | 48.8566 | 2.3522\npolygon | zone-a | Zone A | #b56b45 | 48.854,2.347;48.858,2.347;48.858,2.354;48.854,2.354",
  },
  cartographicMap: {
    title: "Objets cartographiques", body: "geographic", value: "420",
    lines: "point | atelier | Atelier | #2f7d68 | 2.3522 | 48.8566\npolygon | zone-a | Zone A | #b56b45 | 2.347,48.854;2.354,48.854;2.354,48.858;2.347,48.858",
  },
  geofence: {
    title: "Périmètres de travail", value: "420",
    lines: "zone-a | Zone A | #2f7d68 | 48.854,2.347;48.858,2.347;48.858,2.354\nzone-b | Zone B | #b56b45 | 48.86,2.35;48.863,2.35;48.863,2.356",
  },
};

for (const target of frozen.criteria.targets) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Cartes locales", components: [{ name, fields: data }] });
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
      for (const key of ["tileUrl", "wmsUrl", "endpoint", "gps", "geocode", "sourceUrl"])
        assert.throws(() => check(request({ ...fields, [key]: "https://example.invalid" })));
    });
  }
}

test("les cartes refusent géométries, projections et hauteurs invalides", () => {
  assert.ok(check({ target: "app", title: "Plan local", components: [{
    name: "bpm.mapView",
    fields: { title: "Repères", body: "simple", value: "380", lines: "marker | a | A | #112233 | 500 | -800" },
  }] }).valid);
  const cases = [
    ["mapView", { ...fixtures.mapView, body: "mercator" }],
    ["mapView", { ...fixtures.mapView, value: "279" }],
    ["mapView", { ...fixtures.mapView, lines: "marker | a | A | #112233 | 91 | 2" }],
    ["mapView", { ...fixtures.mapView, body: "simple", lines: "marker | a | A | #112233 | 10001 | 2" }],
    ["mapView", { ...fixtures.mapView, lines: "polygon | a | A | #112233 | 48,2;48,2;49,3" }],
    ["cartographicMap", { ...fixtures.cartographicMap, body: "simple" }],
    ["cartographicMap", { ...fixtures.cartographicMap, lines: "point | a | A | #112233 | 181 | 48" }],
    ["cartographicMap", { ...fixtures.cartographicMap, lines: "polygon | a | A | #112233 | 2,48;3,49" }],
    ["geofence", { ...fixtures.geofence, value: "601" }],
    ["geofence", { ...fixtures.geofence, lines: "zone-a | A | rouge | 48,2;49,2;49,3" }],
    ["geofence", { ...fixtures.geofence, lines: "zone-a | A | #112233 | 48,2;49,2;49,3\nzone-a | B | #445566 | 48,4;49,4;49,5" }],
  ];
  for (const [kind, fields] of cases)
    assert.throws(() => check({ target: "app", title: "Cartes", components: [{ name: "bpm." + kind, fields }] }), kind);
});

test("le protocole gelé conserve sélections, abstentions et contre-exemples", () => {
  let falsePositives = 0;
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
    if (row.candidate.action === "unmatched" && result.components) falsePositives += 1;
  }
  assert.equal(falsePositives, frozen.criteria.unsafeFalsePositives);
});
