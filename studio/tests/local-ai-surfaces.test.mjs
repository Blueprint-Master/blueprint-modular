import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-ai-surfaces-60.json", import.meta.url), "utf8"));
const fixtures = {
  chatInterface: {
    title: "Échange de préparation", body: "Écrire un message local…", value: "360",
    lines: "system | Démonstration locale, sans modèle ni serveur\nassistant | Les messages ci-dessous sont fournis avec le projet.",
  },
  aiQueryBar: {
    title: "Aide locale", body: "Choisir ou saisir une question fournie…",
    lines: "Quel est le statut ? | Prêt pour relecture locale.\nQuelles données sont utilisées ? | Uniquement les réponses fournies dans ce bloc.",
  },
  assistantPanel: {
    title: "Assistant de démonstration",
    lines: "1 | Le TRS est présenté sans analyse distante.\n2 | La ligne B est indiquée dans les données fournies.\n3 | Aucune conclusion sans seuil fourni.\n4 | Relire les données avant toute décision.",
  },
};

for (const target of frozen.criteria.targets) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Surfaces IA locales", components: [{ name, fields: data }] });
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
      for (const key of ["endpoint", "model", "apiUrl", "stream", "onQuery"])
        assert.throws(() => check(request({ ...fields, [key]: "x" })));
    });
  }
}

test("les champs refusent conversations, questions et réponses statiques invalides", () => {
  const manyMessages = Array.from({ length: 31 }, (_, i) => "user | Message " + i).join("\n");
  const manyQuestions = Array.from({ length: 13 }, (_, i) => "Question " + i + " | Réponse " + i).join("\n");
  const cases = [
    ["chatInterface", { ...fixtures.chatInterface, lines: "agent | Réponse" }],
    ["chatInterface", { ...fixtures.chatInterface, value: "279" }],
    ["chatInterface", { ...fixtures.chatInterface, value: "601" }],
    ["chatInterface", { ...fixtures.chatInterface, lines: manyMessages }],
    ["chatInterface", { ...fixtures.chatInterface, lines: "user | Texte\u0007" }],
    ["aiQueryBar", { ...fixtures.aiQueryBar, lines: "Question | Oui\n question  | Non" }],
    ["aiQueryBar", { ...fixtures.aiQueryBar, lines: "Question |" }],
    ["aiQueryBar", { ...fixtures.aiQueryBar, lines: manyQuestions }],
    ["assistantPanel", { ...fixtures.assistantPanel, lines: "1 | A\n2 | B\n3 | C" }],
    ["assistantPanel", { ...fixtures.assistantPanel, lines: "1 | A\n1 | B\n3 | C\n4 | D" }],
    ["assistantPanel", { ...fixtures.assistantPanel, lines: "1 | A\n2 | B\n3 | C\n5 | D" }],
  ];
  for (const [kind, fields] of cases)
    assert.throws(() => check({ target: "app", title: "Surfaces locales", components: [{ name: "bpm." + kind, fields }] }), kind);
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
