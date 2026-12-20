import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-geo-inputs-62.json", import.meta.url), "utf8"));
const fixtures = {
  locationField: {
    title: "Atelier central", body: "12 rue des Ateliers, Paris", value: "420",
    lines: "48.854 | 2.347\n48.858 | 2.347\n48.858 | 2.354\n48.854 | 2.354",
  },
  routePlanner: {
    title: "Tournée fournie", value: "420",
    lines: "atelier | Atelier | 48.8566 | 2.3522\ndepot | Dépôt | 48.8662 | 2.3338\nquai | Quai | 48.8451 | 2.3742",
  },
};

for (const target of frozen.criteria.targets) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Géographie locale", components: [{ name, fields: data }] });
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
      for (const key of ["tileUrl", "endpoint", "gps", "geocode", "routing", "traffic", "sourceUrl"])
        assert.throws(() => check(request({ ...fields, [key]: "https://example.invalid" })));
    });
  }
}

test("les lieux et arrêts refusent coordonnées, géométries et identifiants invalides", () => {
  const cases = [
    ["locationField", { ...fixtures.locationField, value: "279" }],
    ["locationField", { ...fixtures.locationField, lines: "48 | 2\n49 | 3" }],
    ["locationField", { ...fixtures.locationField, lines: "91 | 2" }],
    ["locationField", { ...fixtures.locationField, lines: "48 | 2\n48 | 2\n49 | 3" }],
    ["routePlanner", { ...fixtures.routePlanner, lines: "a | A | 48 | 2" }],
    ["routePlanner", { ...fixtures.routePlanner, lines: "a | A | 48 | 2\na | B | 49 | 3" }],
    ["routePlanner", { ...fixtures.routePlanner, lines: "a | A | 48 | 2\nb | B | 49 | 181" }],
  ];
  for (const [kind, fields] of cases)
    assert.throws(() => check({ target: "app", title: "Géographie", components: [{ name: "bpm." + kind, fields }] }), kind);
});

test("les cartes locales n’embarquent plus d’icône Leaflet distante", () => {
  const dist = dirname(fileURLToPath(import.meta.resolve("@blueprint-modular/core")));
  const files = [];
  const visit = dir => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) visit(path);
      else if (/\.(?:c|m)?js$/.test(name)) files.push(path);
    }
  };
  visit(dist);
  const installed = files.map(path => readFileSync(path, "utf8")).join("\n");
  assert.doesNotMatch(installed, /unpkg\.com\/leaflet|marker-icon(?:-2x)?\.png|marker-shadow\.png/);
  assert.match(installed, /data:image\/svg\+xml/);
});

test("le protocole gelé conserve sélections, abstentions et contre-exemples", () => {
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
