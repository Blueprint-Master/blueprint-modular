import test from "node:test";
import assert from "node:assert/strict";
import { check, prepare } from "../src/bridge.js";
import { compose, info } from "../src/planner.js";

const name = "bpm.offlineIndicator";
const fields = { title: "Carnet", body: "Conservez vos notes." };
for (const target of ["site", "app", "desktop", "extension"]) {
  const plan = data => ({ target, title: "Essai", components: [{ name, fields: data }] });
  test(target + " shows local network advice without providing a status or a queue", () => {
    const link = info(name).studio;
    assert.ok(link.insertable && !link.sampleOnly);
    assert.deepEqual(Object.keys(link.fields), ["title", "body"]);
    assert.ok(check(plan({})).valid);
    const block = compose(plan(fields)).pages[0].blocks.at(-1);
    assert.equal(block.type, "ui_offlineIndicator");
    assert.equal(block.title, fields.title);
    assert.equal(block.body, fields.body);
    for (const key of ["online", "status", "signal", "endpoint", "demo", "sync", "queueSize"]) {
      assert.ok(!Object.hasOwn(block, key));
      assert.throws(() => check(plan({ ...fields, [key]: "x" })));
    }
  });
  test(target + " requires the whole example or two visible lines", () => {
    for (const key of Object.keys(fields)) {
      assert.throws(() => compose(plan({ [key]: fields[key] })));
      for (const bad of [false, " ", "\u200b", "A\tB", "A\nB"])
        assert.throws(() => check(plan({ ...fields, [key]: bad })));
    }
  });
}
for (const target of ["site", "app", "desktop", "extension"]) {
  test(target + " asks for review before selecting a browser signal by description", () => {
    for (const intent of ["Indicateur hors ligne selon le navigateur.",
      "Use the offline indicator to send an email on disconnect."]) {
      const result = prepare(target, [intent]);
      assert.equal(result.steps[0].action, "review");
      assert.equal(result.example, null);
      assert.match(result.steps[0].options[0].meaning, /Aucun test serveur/);
    }
    assert.equal(prepare(target, [name]).example.components[0].name, name);
    assert.match(prepare(target, [name]).controls[0].usage, /Aucun test serveur/);
  });
}
