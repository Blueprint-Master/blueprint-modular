import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-workbench-53.json", import.meta.url), "utf8"));
const fixtures = {
  commandPalette: { title: "Actions de l’atelier", body: "Rechercher une action locale…", lines: "summary | Afficher le résumé | Ouvre le résumé dans cette vue | Lecture | ⌘1\nexport | Préparer l’export | Affiche une confirmation locale | Données | ⌘2" },
  predictiveChart: { title: "Prévision fournie", body: "3.5", lines: "history | 1 | 18\nhistory | 2 | 21\nhistory | 3 | 20\nprediction | 4 | 23 | 20 | 26\nprediction | 5 | 25 | 21 | 29\nprediction | 6 | 27 | 22 | 32" },
  invoiceTemplate: { title: "Brouillon de facture", body: "AT-2026-014 | 2026-12-17 | 20", lines: "issuer | Atelier Modular — Paris\nclient | Maison Exemple — Lyon\nline | Maquette | 2 | 120.00\nline | Relecture | 1 | 75.00" },
};

for (const target of ["site", "app", "desktop", "extension"]) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Atelier local", components: [{ name, fields: data }] });
    test(target + " · " + kind + " utilise le Core original", () => {
      assert.equal(typeof bpm[kind], "function");
      const link = info(name).studio;
      assert.ok(link.insertable && !link.sampleOnly);
      assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
      assert.ok(check(request({})).valid);
      const block = compose(request(fields)).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
      for (const key of ["endpoint", "command", "model", "legal", "send", "account", "onAction"])
        assert.throws(() => check(request({ ...fields, [key]: "x" })));
    });
  }
}

test("commandPalette borne les actions locales et leurs identifiants", () => {
  const request = fields => ({ target: "app", title: "Palette", components: [{ name: "bpm.commandPalette", fields }] });
  assert.ok(check(request(fixtures.commandPalette)).valid);
  for (const lines of [
    "one | Une seule | Description | Catégorie | ⌘1",
    "bad id | Action | Description | Catégorie | ⌘1\nok | Autre | Description | Catégorie | ⌘2",
    "same | Action | Description | Catégorie | ⌘1\nsame | Autre | Description | Catégorie | ⌘2",
    "one | Action | Description | Catégorie | ⌘1\ntwo | Autre | Description | Catégorie",
  ]) assert.throws(() => check(request({ ...fixtures.commandPalette, lines })));
});

test("predictiveChart accepte seulement des séries fournies comparables", () => {
  const request = fields => ({ target: "site", title: "Prévision", components: [{ name: "bpm.predictiveChart", fields }] });
  assert.ok(check(request(fixtures.predictiveChart)).valid);
  for (const fields of [
    { ...fixtures.predictiveChart, body: "maintenant" },
    { ...fixtures.predictiveChart, lines: "history | 1 | 18\nhistory | 1 | 20\nprediction | 2 | 21 | 19 | 23\nprediction | 3 | 22 | 20 | 24" },
    { ...fixtures.predictiveChart, lines: "history | 1 | 18\nhistory | 2 | 20\nprediction | 2 | 21 | 19 | 23\nprediction | 3 | 22 | 20 | 24" },
    { ...fixtures.predictiveChart, lines: "history | 1 | 18\nhistory | 2 | 20\nprediction | 3 | 25 | 26 | 28\nprediction | 4 | 27 | 24 | 30" },
    { ...fixtures.predictiveChart, lines: "history | 1 | NaN\nhistory | 2 | 20\nprediction | 3 | 25 | 22 | 28\nprediction | 4 | 27 | 24 | 30" },
  ]) assert.throws(() => check(request(fields)));
});

test("invoiceTemplate reste un brouillon arithmétique borné", () => {
  const request = fields => ({ target: "desktop", title: "Facture", components: [{ name: "bpm.invoiceTemplate", fields }] });
  assert.ok(check(request(fixtures.invoiceTemplate)).valid);
  for (const fields of [
    { ...fixtures.invoiceTemplate, body: "AT-1 | demain | 20" },
    { ...fixtures.invoiceTemplate, body: "AT-1 | 2026-12-17 | 101" },
    { ...fixtures.invoiceTemplate, lines: "client | Client\nissuer | Émetteur\nline | Service | 1 | 10" },
    { ...fixtures.invoiceTemplate, lines: "issuer | Émetteur\nclient | Client\nline | Service | 0 | 10" },
    { ...fixtures.invoiceTemplate, lines: "issuer | Émetteur\nclient | Client\nline | Service | 1 | 10.001" },
  ]) assert.throws(() => check(request(fields)));
});

test("le protocole gelé conserve relectures, abstentions et contre-exemple", () => {
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
  }
});
