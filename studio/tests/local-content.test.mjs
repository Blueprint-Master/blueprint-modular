import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-content-58.json", import.meta.url), "utf8"));
const fixtures = {
  html: { title: "Note structurée", lines: "<h2>Atelier</h2><p>Préparer les <strong>épreuves</strong>.</p>" },
  richTextEditor: { title: "Compte rendu", body: "Rédigez le brouillon", lines: "<p>Décisions</p><ul><li>Relire</li></ul>" },
  emailComposer: { title: "Préparer un message", body: "destinataire@example.invalid", alt: "Épreuve à relire", lines: "<p>Bonjour,</p><p>Brouillon à relire.</p>" },
};

for (const target of frozen.criteria.targets) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Contenu local", components: [{ name, fields: data }] });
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
      for (const key of ["endpoint", "onSend", "smtp", "attachment", "sync"])
        assert.throws(() => check(request({ ...fields, [key]: "x" })));
    });
  }
}

test("les champs Studio refusent le contenu actif ou distant", () => {
  const cases = [
    ["html", { ...fixtures.html, lines: "<script>alert(1)</script><p>Texte</p>" }],
    ["html", { ...fixtures.html, lines: "<p onclick=x>Texte</p>" }],
    ["richTextEditor", { ...fixtures.richTextEditor, lines: "<a href=https://example.com>Lien</a>" }],
    ["richTextEditor", { ...fixtures.richTextEditor, lines: "<img src=x>" }],
    ["emailComposer", { ...fixtures.emailComposer, lines: "<iframe src=https://example.com></iframe>" }],
  ];
  for (const [kind, fields] of cases)
    assert.throws(() => check({ target: "app", title: "Contenu", components: [{ name: "bpm." + kind, fields }] }));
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
