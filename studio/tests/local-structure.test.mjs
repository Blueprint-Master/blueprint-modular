import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-structure-55.json", import.meta.url), "utf8"));
const fixtures = {
  page: {
    title: "Carnet d’atelier",
    body: "Ce cadre organise un contenu local sans ajouter de publication ni de navigation.",
  },
  pageLayout: {
    title: "Atelier",
    body: "overview",
    lines: "overview | Vue d’ensemble | dashboard | Les repères essentiels de la séance.\nnotes | Notes | description | Les observations restent dans cette vue.\nreview | Relecture | fact_check | Vérifier les éléments avant de continuer.",
  },
  tour: {
    title: "Découvrir la vue",
    lines: "intro | Point de départ | Cette carte présente le parcours.\ndetail | Détail | Cette carte montre une seconde étape.\nfinish | Terminer | Fermez la visite pour revenir à la vue.",
  },
};

for (const target of frozen.criteria.targets) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Structure locale", components: [{ name, fields: data }] });
    test(target + " · " + kind + " conserve le Core et le plan exact", () => {
      assert.equal(typeof bpm[kind], "function");
      const link = info(name).studio;
      assert.ok(link.insertable && !link.sampleOnly);
      assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
      assert.ok(check(request(fields)).valid);
      const block = compose(request(fields)).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
      assert.throws(() => check(request({ ...fields, endpoint: "https://example.invalid" })));
    });
  }
}

test("page, pageLayout et tour refusent les données ambiguës", () => {
  const request = (name, fields) => () => check({
    target: "app", title: "Invalides", components: [{ name: "bpm." + name, fields }],
  });
  for (const [name, fields] of [
    ["page", { ...fixtures.page, body: "   " }],
    ["pageLayout", { ...fixtures.pageLayout, body: "missing" }],
    ["pageLayout", { ...fixtures.pageLayout, lines: "same | Un | home | A\nsame | Deux | home | B" }],
    ["pageLayout", { ...fixtures.pageLayout, lines: "one | Un | ../route | A\ntwo | Deux | home | B" }],
    ["tour", { ...fixtures.tour, lines: "bad id | Un | A\ntwo | Deux | B" }],
    ["tour", { ...fixtures.tour, lines: "one | Même | A\ntwo | même | B" }],
  ]) assert.throws(request(name, fields), undefined, name);
});

test("le protocole gelé conserve les refus et les sélections attendus", () => {
  let falsePositives = 0;
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
    if (row.candidate.action === "unmatched" && result.components) falsePositives += 1;
  }
  assert.equal(falsePositives, frozen.criteria.unsafeFalsePositives);
});
