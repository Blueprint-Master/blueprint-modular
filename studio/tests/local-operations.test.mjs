import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-operations-59.json", import.meta.url), "utf8"));
const fixtures = {
  liveChart: {
    title: "Température de l’atelier", body: "°C", value: "120", alt: "24",
    lines: "-90 | 20.5\n-60 | 21.2\n-30 | 22.1\n0 | 22.8",
  },
  flightMap: {
    title: "Vols de démonstration", body: "Positions fournies · aucune donnée en direct", value: "420",
    lines: "azur01 | Azur 01 | 48.8566 | 2.3522 | 82 | #7dd3fc\nambre02 | Ambre 02 | 43.6047 | 1.4442 | 310 | #f6c177",
  },
  mapLayerControl: {
    title: "Calques de l’étude", body: "yes",
    lines: "parcelles | Parcelles | true | 1\nrelief | Relief fourni | false | 0.65",
  },
};

for (const target of frozen.criteria.targets) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Opérations locales", components: [{ name, fields: data }] });
    test(target + " · " + kind + " conserve le composant Core et le plan", () => {
      assert.equal(typeof bpm[kind], "function");
      const link = info(name).studio;
      assert.ok(link.insertable && !link.sampleOnly);
      assert.match(link.operationalContract, /^local-/);
      assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
      assert.ok(check(request(fields)).valid);
      const block = compose(request(fields)).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
      for (const key of ["endpoint", "fetch", "stream", "onConnect", "remoteUrl"])
        assert.throws(() => check(request({ ...fields, [key]: "x" })));
    });
  }
}

test("les champs refusent séries, positions et calques invalides", () => {
  const cases = [
    ["liveChart", { ...fixtures.liveChart, lines: "-30 | 20\n-30 | 21" }],
    ["liveChart", { ...fixtures.liveChart, lines: "-30 | 20\n1 | 21" }],
    ["liveChart", { ...fixtures.liveChart, lines: "-30 | NaN\n0 | 21" }],
    ["liveChart", { ...fixtures.liveChart, value: "3601" }],
    ["flightMap", { ...fixtures.flightMap, lines: "a | A | 91 | 2 | 0 | #112233" }],
    ["flightMap", { ...fixtures.flightMap, lines: "a | A | 48 | 181 | 0 | #112233" }],
    ["flightMap", { ...fixtures.flightMap, lines: "a | A | 48 | 2 | 0 | rouge" }],
    ["flightMap", { ...fixtures.flightMap, lines: "a | A | 48 | 2 | 0 | #112233\na | B | 43 | 1 | 1 | #445566" }],
    ["mapLayerControl", { ...fixtures.mapLayerControl, lines: "a | A | maybe | 1" }],
    ["mapLayerControl", { ...fixtures.mapLayerControl, lines: "a | A | true | 1.1" }],
    ["mapLayerControl", { ...fixtures.mapLayerControl, lines: "a | A | true | 1\na | B | false | 0" }],
  ];
  for (const [kind, fields] of cases)
    assert.throws(() => check({ target: "app", title: "Opérations", components: [{ name: "bpm." + kind, fields }] }), kind);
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
