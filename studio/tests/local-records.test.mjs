import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-records-52.json", import.meta.url), "utf8"));
const fixtures = {
  addressInput: { title: "Adresse de l’atelier", body: "fields", lines: "12 rue des Ateliers | Bâtiment B | 75011 | Paris" },
  notificationCenter: { title: "Journal local", lines: "n1 | info | 2026-12-17T09:00:00Z | unread | Épreuve prête | Vérifiez la mise en page.\nn2 | success | 2026-12-17T08:30:00Z | read | Contrôle terminé | Les champs sont complets." },
  filePreview: { title: "notes.md", body: "text/markdown", lines: "## Notes\nCe texte est embarqué dans le projet.\nAucun réseau n’est appelé." },
};

for (const target of ["site", "app", "desktop", "extension"]) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Données locales", components: [{ name, fields: data }] });
    test(target + " · " + kind + " utilise le Core original", () => {
      assert.equal(typeof bpm[kind], "function");
      const link = info(name).studio;
      assert.ok(link.insertable && !link.sampleOnly);
      assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
      assert.ok(check(request({})).valid);
      const block = compose(request(fields)).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
      for (const key of ["url", "endpoint", "account", "sync", "push", "history", "onChange", "onDismiss"])
        assert.throws(() => check(request({ ...fields, [key]: "x" })));
    });
  }
}

test("addressInput reste une saisie française locale", () => {
  const request = fields => ({ target: "app", title: "Adresse", components: [{ name: "bpm.addressInput", fields }] });
  for (const body of ["single", "fields"])
    assert.ok(check(request({ ...fixtures.addressInput, body })).valid);
  for (const fields of [
    { ...fixtures.addressInput, body: "autocomplete" },
    { ...fixtures.addressInput, lines: "Rue | | 7501 | Paris" },
    { ...fixtures.addressInput, lines: "Rue | | 75011 | " },
    { ...fixtures.addressInput, lines: `${"R".repeat(121)} | | 75011 | Paris` },
  ]) assert.throws(() => check(request(fields)));
});

test("notificationCenter n’accepte que des événements déclarés et bornés", () => {
  const request = fields => ({ target: "site", title: "Notifications", components: [{ name: "bpm.notificationCenter", fields }] });
  assert.ok(check(request(fixtures.notificationCenter)).valid);
  const line = "n1 | info | 2026-12-17T09:00:00Z | unread | Titre | Message";
  for (const lines of [
    "n1 | push | 2026-12-17T09:00:00Z | unread | Titre | Message",
    "n1 | info | demain | unread | Titre | Message",
    "n1 | info | 2026-12-17T09:00:00Z | sent | Titre | Message",
    `${line}\n${line}`,
    Array.from({ length: 21 }, (_, i) => `n${i} | info | 2026-12-17T09:00:00Z | unread | Titre | Message`).join("\n"),
  ]) assert.throws(() => check(request({ ...fixtures.notificationCenter, lines })));
});

test("filePreview construit seulement un texte embarqué cohérent", () => {
  const request = fields => ({ target: "desktop", title: "Aperçu", components: [{ name: "bpm.filePreview", fields }] });
  for (const [title, body, lines] of [
    ["notes.txt", "text/plain", "Texte"],
    ["notes.md", "text/markdown", "# Titre"],
    ["types.ts", "text/typescript", "type Id = string;"],
    ["data.json", "application/json", "{\"ok\":true}"],
  ]) assert.ok(check(request({ title, body, lines })).valid);
  for (const fields of [
    { title: "https://example.test/a.txt", body: "text/plain", lines: "Texte" },
    { title: "../notes.txt", body: "text/plain", lines: "Texte" },
    { title: "notes.pdf", body: "application/pdf", lines: "PDF" },
    { title: "notes.json", body: "application/json", lines: "{" },
    { title: "notes.txt", body: "text/plain", lines: "" },
  ]) assert.throws(() => check(request(fields)));
});

test("le protocole gelé conserve succès, abstentions et contre-exemple", () => {
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
  }
});
