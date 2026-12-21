import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-visualization-57.json", import.meta.url), "utf8"));
const fixtures = {
  plotlyChart: {
    title: "Production de l’atelier", body: "line", value: "360",
    lines: "Lundi | 18\nMardi | 24\nMercredi | 21\nJeudi | 32",
  },
  scheduler: {
    title: "Semaine de l’atelier", body: "week", value: "8", alt: "20",
    lines: "1 | Préparation | 09:00 | 10:00 | Atelier | #3b82f6\n3 | Relecture | 14:00 | 15:30 | Bureau | #f59e0b",
  },
  skyMap: {
    title: "Observations relevées", body: "hours", value: "380",
    lines: "sirius | Sirius | 6.7525 | -16.7161\nvega | Véga | 18.6156 | 38.7837\nantares | Antarès | 16.4901 | -26.432",
  },
};

for (const target of frozen.criteria.targets) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Visualisation locale", components: [{ name, fields: data }] });
    test(target + " · " + kind + " conserve le composant Core et le plan", () => {
      assert.equal(typeof bpm[kind], "function");
      const link = info(name).studio;
      assert.ok(link.insertable && !link.sampleOnly);
      if (kind === "plotlyChart") {
        assert.equal(info(name).review, "needs-curation");
        assert.equal(link.operationalContract, "local-supplied-traces-v1");
      }
      assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
      assert.ok(check(request(fields)).valid);
      const block = compose(request(fields)).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
      for (const key of ["endpoint", "iframeSrc", "sync", "catalogue", "live", "onFetch"])
        assert.throws(() => check(request({ ...fields, [key]: "x" })));
    });
  }
}

test("plotlyChart n’accepte que des traces locales finies", () => {
  const request = fields => ({ target: "site", title: "Graphique", components: [{ name: "bpm.plotlyChart", fields }] });
  for (const fields of [
    { ...fixtures.plotlyChart, body: "iframe" },
    { ...fixtures.plotlyChart, value: "239" },
    { ...fixtures.plotlyChart, lines: "A | 1" },
    { ...fixtures.plotlyChart, lines: "A | 1\na | 2" },
    { ...fixtures.plotlyChart, lines: "A | NaN\nB | 2" },
    { ...fixtures.plotlyChart, lines: "A | 1000000001\nB | 2" },
  ]) assert.throws(() => check(request(fields)));
});

test("scheduler borne la période et refuse les événements incohérents", () => {
  const request = fields => ({ target: "app", title: "Agenda", components: [{ name: "bpm.scheduler", fields }] });
  for (const fields of [
    { ...fixtures.scheduler, body: "year" },
    { ...fixtures.scheduler, value: "20", alt: "8" },
    { ...fixtures.scheduler, lines: "0 | Préparation | 09:00 | 10:00 | Atelier | #3b82f6" },
    { ...fixtures.scheduler, lines: "1 | Préparation | 10:00 | 09:00 | Atelier | #3b82f6" },
    { ...fixtures.scheduler, lines: "1 | Préparation | 07:30 | 09:00 | Atelier | #3b82f6" },
    { ...fixtures.scheduler, lines: "1 | Préparation | 19:00 | 20:30 | Atelier | #3b82f6" },
    { ...fixtures.scheduler, lines: "1 | Préparation | 09:00 | 10:00 | Atelier | blue" },
  ]) assert.throws(() => check(request(fields)));
});

test("skyMap exige des coordonnées équatoriales décimales dans leurs bornes", () => {
  const request = fields => ({ target: "desktop", title: "Ciel", components: [{ name: "bpm.skyMap", fields }] });
  for (const fields of [
    { ...fixtures.skyMap, body: "radians" },
    { ...fixtures.skyMap, value: "700" },
    { ...fixtures.skyMap, lines: "sirius | Sirius | 25 | -16" },
    { ...fixtures.skyMap, lines: "sirius | Sirius | 6 | -91" },
    { ...fixtures.skyMap, lines: "sirius | Sirius | 6 | -16\nsirius | Autre | 7 | 20" },
    { ...fixtures.skyMap, lines: "1bad | Sirius | 6 | -16" },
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
