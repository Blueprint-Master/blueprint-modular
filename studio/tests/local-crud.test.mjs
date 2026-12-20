import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-crud-67.json", import.meta.url), "utf8"));
const fields = {
  title: "Suivi local des éléments",
  lines: "item-1 | Premier élément | draft | À relire\nitem-2 | Deuxième élément | active | Prêt pour la revue",
};

for (const target of frozen.criteria.targets) {
  test(target + " · crud conserve le composant Core et le plan", () => {
    assert.equal(typeof bpm.crud, "function");
    const link = info("bpm.crud").studio;
    assert.ok(link.insertable && !link.sampleOnly);
    assert.equal(link.operationalContract, "local-ephemeral-crud-v1");
    assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
    const request = { target, title: "Registre local", components: [{ name: "bpm.crud", fields }] };
    assert.ok(check(request).valid);
    const block = compose(request).pages[0].blocks.at(-1);
    assert.equal(block.type, "ui_crud");
    for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
  });
}

test("crud refuse les données invalides et les capacités distantes", () => {
  const request = data => ({ target: "app", title: "Registre local", components: [{ name: "bpm.crud", fields: data }] });
  for (const data of [
    { ...fields, title: "" },
    { ...fields, lines: "" },
    { ...fields, lines: "1bad | Nom | draft | Note" },
    { ...fields, lines: "item | Nom | pending | Note" },
    { ...fields, lines: "item | Nom | draft | Note\nITEM | Autre | active | Note" },
    { ...fields, endpoint: "/api/items" },
    { ...fields, mode: "remote" },
    { ...fields, persist: "true" },
  ]) assert.throws(() => check(request(data)));
});

test("le rendu Core local affiche les lignes sans endpoint ni faux succès", () => {
  const html = renderToStaticMarkup(bpm.crud({
    title: fields.title,
    mode: "local",
    initialData: [{ id: "item-1", name: "Premier élément", status: "draft", note: "À relire" }],
    columns: [{ key: "name", label: "Nom" }, { key: "status", label: "État" }, { key: "note", label: "Note" }],
    fields: [{ key: "name", label: "Nom", type: "text" }],
  }));
  assert.match(html, /Brouillon local · modifications temporaires dans cette vue/);
  assert.match(html, /Premier élément/);
  assert.match(html, /data-crud-mode="local"/);
  assert.doesNotMatch(html, /api\/items|Synchronis|Sauvegardé|Enregistré/);
});

test("le protocole gelé conserve sélections, refus et contre-exemples", () => {
  let falsePositives = 0;
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
    if (row.candidate.action === "unmatched" && result.components) falsePositives += 1;
  }
  assert.equal(falsePositives, frozen.criteria.unsafeFalsePositives);
});
