import test from "node:test";
import assert from "node:assert/strict";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, find, info, plan } from "../src/planner.js";

const fixtures = {
  theme: { title: "Apparence", body: "select", lines: "Clair | Sombre" },
  fab: { title: "Ajouter un repère", body: "bottom-right", lines: "Repère ajouté dans cette vue" },
  toast: { title: "Prévisualisation", body: "info", lines: "Le message est affiché dans cette vue." },
};

for (const target of ["site", "app", "desktop", "extension"]) {
  for (const [kind, fields] of Object.entries(fixtures)) {
    const name = "bpm." + kind;
    const request = data => ({ target, title: "Actions locales", components: [{ name, fields: data }] });
    test(target + " · " + kind + " utilise le Core original", () => {
      assert.equal(typeof bpm[kind], "function");
      const link = info(name).studio;
      assert.ok(link.insertable && !link.sampleOnly);
      assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
      assert.ok(check(request({})).valid);
      const block = compose(request(fields)).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
      for (const key of ["endpoint", "onClick", "action", "account", "sync", "history", "pageIcon", "html"])
        assert.throws(() => check(request({ ...fields, [key]: "x" })));
    });
  }
}

test("theme borne la préférence au navigateur courant", () => {
  const request = fields => ({ target: "app", title: "Thème", components: [{ name: "bpm.theme", fields }] });
  for (const body of ["toggle", "select"])
    assert.ok(check(request({ ...fixtures.theme, body })).valid);
  for (const fields of [
    { ...fixtures.theme, body: "system" },
    { ...fixtures.theme, lines: "Clair" },
    { ...fixtures.theme, lines: "Clair | clair" },
    { ...fixtures.theme, lines: `Clair | ${"S".repeat(61)}` },
  ]) assert.throws(() => check(request(fields)));
  for (const query of ["Synchroniser le thème avec mon compte", "Keep the theme across devices"])
    assert.equal(find(query, "app").status, "unmatched");
  assert.equal(plan(["bpm.theme"], "app").components[0].name, "bpm.theme");
});

test("fab ne reçoit qu'une action locale démontrable", () => {
  const request = fields => ({ target: "site", title: "Action", components: [{ name: "bpm.fab", fields }] });
  for (const body of ["bottom-right", "bottom-left", "top-right", "top-left"])
    assert.ok(check(request({ ...fixtures.fab, body })).valid);
  for (const fields of [
    { ...fixtures.fab, body: "center" },
    { ...fixtures.fab, lines: "" },
    { ...fixtures.fab, lines: "A\nB" },
    { ...fixtures.fab, lines: "A".repeat(301) },
  ]) assert.throws(() => check(request(fields)));
  assert.equal(plan(["bpm.fab"], "site").components[0].name, "bpm.fab");
});

test("toast reste un affichage local sans livraison ni historique", () => {
  const request = fields => ({ target: "desktop", title: "Message", components: [{ name: "bpm.toast", fields }] });
  for (const body of ["info", "success", "warning", "error"])
    assert.ok(check(request({ ...fixtures.toast, body })).valid);
  for (const fields of [
    { ...fixtures.toast, body: "push" },
    { ...fixtures.toast, lines: "" },
    { ...fixtures.toast, lines: "A\nB" },
    { ...fixtures.toast, lines: "A".repeat(301) },
  ]) assert.throws(() => check(request(fields)));
  assert.equal(plan(["bpm.toast"], "desktop").components[0].name, "bpm.toast");
});
