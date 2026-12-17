import test from "node:test";
import assert from "node:assert/strict";
import { bpm } from "@blueprint-modular/core/essentials";
import { check, prepare } from "../src/bridge.js";
import { compose, find, info } from "../src/planner.js";

const fixtures = {
  nfcBadge: { title: "Compatible NFC", body: "success" },
  free: { title: "Synthèse", body: "Contenu borné et local." },
  streamingText: {
    title: "Réponse expliquée",
    body: "markdown",
    lines: "## Départ\nDeuxième fragment.\nAucun réseau.",
  },
};

for (const target of ["site", "app", "desktop", "extension"]) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const plan = data => ({ target, title: "Affichages locaux", components: [{ name, fields: data }] });
    test(target + " · " + kind + " utilise le Core original", () => {
      assert.equal(typeof bpm[kind], "function");
      const link = info(name).studio;
      assert.ok(link.insertable && !link.sampleOnly);
      assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
      assert.ok(check(plan({})).valid);
      const block = compose(plan(fields)).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
      for (const key of ["onScan", "onWrite", "model", "endpoint", "fetch", "html", "children"])
        assert.throws(() => check(plan({ ...fields, [key]: "x" })));
    });
  }
}

test("nfcBadge décrit un état et ne promet jamais un accès NFC", () => {
  for (const variant of ["default", "primary", "success"])
    compose({ target: "app", title: "NFC", components: [{ name: "bpm.nfcBadge", fields: { title: "État", body: variant } }] });
  for (const body of ["", "active", "scan", "SUCCESS", null])
    assert.throws(() => check({ target: "app", title: "NFC", components: [{ name: "bpm.nfcBadge", fields: { title: "État", body } }] }));
  const result = find("scanner un tag NFC avec le téléphone", "app");
  assert.notEqual(result.status, "ready");
  assert.match(JSON.stringify(result), /Aucun accès au matériel/);
});

test("free reste un cadre passif avec du texte borné", () => {
  const base = { target: "site", title: "Cadre", components: [{ name: "bpm.free", fields: fixtures.free }] };
  assert.ok(check(base).valid);
  for (const fields of [
    { ...fixtures.free, title: "\u200b" },
    { ...fixtures.free, title: "A".repeat(81) },
    { ...fixtures.free, body: "B".repeat(1001) },
    { ...fixtures.free, body: "A\nB" },
  ]) assert.throws(() => check({ ...base, components: [{ name: "bpm.free", fields }] }));
});

test("streamingText simule des fragments sans appeler de modèle", () => {
  const name = "bpm.streamingText";
  for (const target of ["site", "app", "desktop", "extension"]) {
    assert.ok(prepare(target, [name]).example);
    for (const query of [
      "Streamer la réponse de l'API en direct",
      "Appeler un modèle et afficher ses tokens",
      "Connect streaming text to a remote model",
    ]) assert.equal(find(query, target).status, "unmatched");
  }
  const plan = fields => ({ target: "site", title: "Flux", components: [{ name, fields }] });
  for (const body of ["markdown", "plain"]) assert.ok(check(plan({ ...fixtures.streamingText, body })).valid);
  for (const fields of [
    { ...fixtures.streamingText, body: "html" },
    { ...fixtures.streamingText, lines: "Un seul fragment" },
    { ...fixtures.streamingText, lines: "A\n" + "B".repeat(301) },
    { ...fixtures.streamingText, lines: "A\n![image](https://example.test/x.png)" },
    { ...fixtures.streamingText, lines: Array.from({ length: 13 }, (_, i) => "Fragment " + i).join("\n") },
  ]) assert.throws(() => check(plan(fields)));
});
