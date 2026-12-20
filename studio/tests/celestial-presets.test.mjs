import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/celestial-presets-56.json", import.meta.url), "utf8"));
const fixtures = {
  galaxyView: {
    title: "Galaxie illustrative", body: "barred",
    lines: "4 | 900 | 100 | 3.8 | 6 | 42 | #91bcff,#dbe6ff,#e9c497",
  },
  orbitalSystem: {
    title: "Système orbital fictif", body: "0",
    lines: "star | Étoile | star | - | - | - | - | - | - | #ffc778 | 14\nplanet | Planète | planet | star | 70 | 0.2 | 30 | 4 | 0 | #78b7ff | 8\nmoon | Lune | moon | planet | 18 | 0.05 | 6 | 2 | 90 | #d8d1c9 | 4",
  },
  solarSystem: {
    title: "Système solaire illustratif", body: "schematic", value: "12", lines: "all | 0",
  },
};

for (const target of frozen.criteria.targets) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Scène céleste locale", components: [{ name, fields: data }] });
    test(target + " · " + kind + " conserve le composant Core et le plan", () => {
      assert.equal(typeof bpm[kind], "function");
      const link = info(name).studio;
      assert.ok(link.insertable && !link.sampleOnly);
      assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
      assert.ok(check(request(fields)).valid);
      const block = compose(request(fields)).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
      for (const key of ["endpoint", "catalogue", "ephemeris", "live", "onObserve"])
        assert.throws(() => check(request({ ...fields, [key]: "x" })));
    });
  }
}

test("galaxyView borne une génération déterministe locale", () => {
  const request = fields => ({ target: "site", title: "Galaxie", components: [{ name: "bpm.galaxyView", fields }] });
  for (const fields of [
    { ...fixtures.galaxyView, body: "catalogue" },
    { ...fixtures.galaxyView, lines: "0 | 900 | 100 | 3.8 | 6 | 42 | #91bcff" },
    { ...fixtures.galaxyView, lines: "4 | 4001 | 100 | 3.8 | 6 | 42 | #91bcff" },
    { ...fixtures.galaxyView, lines: "4 | 900 | 20 | 3.8 | 21 | 42 | #91bcff" },
    { ...fixtures.galaxyView, lines: "4 | 900 | 100 | 3.8 | 6 | 42 | red" },
  ]) assert.throws(() => check(request(fields)));
});

test("orbitalSystem refuse graphes, unités et éléments non vérifiables", () => {
  const request = fields => ({ target: "app", title: "Orbites", components: [{ name: "bpm.orbitalSystem", fields }] });
  const rows = fixtures.orbitalSystem.lines.split("\n");
  for (const lines of [
    rows.slice(0, 1).join("\n"),
    [rows[0], rows[1].replace("| star | 70", "| missing | 70")].join("\n"),
    [rows[0], rows[1].replace("| 0.2 |", "| 1.2 |")].join("\n"),
    [rows[0], rows[1].replace("| 30 |", "| 0 |")].join("\n"),
    [rows[0], rows[1].replace("planet | Planète", "star | Planète")].join("\n"),
  ]) assert.throws(() => check(request({ ...fixtures.orbitalSystem, lines })));
  assert.throws(() => check(request({ ...fixtures.orbitalSystem, body: "maintenant" })));
});

test("solarSystem reste un préréglage illustratif borné", () => {
  const request = fields => ({ target: "desktop", title: "Solaire", components: [{ name: "bpm.solarSystem", fields }] });
  for (const fields of [
    { ...fixtures.solarSystem, body: "live" },
    { ...fixtures.solarSystem, value: "0" },
    { ...fixtures.solarSystem, value: "101" },
    { ...fixtures.solarSystem, lines: "outer | 0" },
    { ...fixtures.solarSystem, lines: "all | aujourd’hui" },
  ]) assert.throws(() => check(request(fields)));
});

test("le protocole gelé conserve sélections, abstentions et contre-exemple", () => {
  let falsePositives = 0;
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
    if (row.candidate.action === "unmatched" && result.components) falsePositives += 1;
  }
  assert.equal(falsePositives, frozen.criteria.unsafeFalsePositives);
});
