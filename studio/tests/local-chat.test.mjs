import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-chat-68.json", import.meta.url), "utf8"));
const fields = {
  title: "Aide locale fournie",
  body: "Saisir une question fournie…",
  lines: "Quel est le statut ? | Prêt pour relecture locale.\nQuelles données sont utilisées ? | Uniquement les réponses fournies dans ce bloc.",
};

for (const target of frozen.criteria.targets) {
  test(target + " · chat conserve le composant Core et le plan sûr", () => {
    assert.equal(typeof bpm.chat, "function");
    const link = info("bpm.chat").studio;
    assert.ok(link.insertable && !link.sampleOnly);
    assert.equal(link.operationalContract, frozen.protocol);
    assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
    const request = { target, title: "Chat local", components: [{ name: "bpm.chat", fields }] };
    assert.ok(check(request).valid);
    assert.equal(compose(request).pages[0].blocks.at(-1).type, "ui_chat");
  });
}

test("chat refuse données invalides et capacités absentes", () => {
  const request = data => ({ target: "app", title: "Chat local", components: [{ name: "bpm.chat", fields: data }] });
  for (const data of [
    { ...fields, title: "" }, { ...fields, body: "" }, { ...fields, lines: "" },
    { ...fields, lines: "Question | Réponse\nquestion | Autre" },
    { ...fields, endpoint: "http://localhost:11434" }, { ...fields, model: "llama3.2" },
  ]) assert.throws(() => check(request(data)));
});

test("rendu Core démo annonce ses limites sans URL ni faux modèle", () => {
  const html = renderToStaticMarkup(bpm.chat({
    title: fields.title, placeholder: fields.body, mode: "demo",
    demoAnswers: { "Quel est le statut ?": "Prêt pour relecture locale." },
  }));
  assert.match(html, /data-chat-mode="demo"/);
  assert.match(html, /Démonstration locale · aucun modèle ni réseau/);
  assert.doesNotMatch(html, /localhost:11434|llama3\.2|Connecté|Synchronisé/);
});

test("protocole gelé conserve sélections, refus et contre-exemples", () => {
  let falsePositives = 0;
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
    if (row.candidate.action === "unmatched" && result.components) falsePositives += 1;
  }
  assert.equal(falsePositives, frozen.criteria.unsafeFalsePositives);
});
