import test from "node:test";
import assert from "node:assert/strict";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info } from "../src/planner.js";

const fields = {
  title: "Parcours",
  body: "fade",
  lines: "Départ | Présenter le contexte.\nSuite | Examiner le détail.",
};

for (const target of ["site", "app", "desktop", "extension"]) {
  const plan = data => ({
    target,
    title: "Essai",
    components: [{ name: "bpm.transition", fields: data }],
  });

  test(target + " exposes the original transition with a complete contract", () => {
    assert.equal(typeof bpm.transition, "function");
    const binding = info("bpm.transition").studio;
    assert.ok(binding.insertable && !binding.sampleOnly);
    assert.deepEqual(Object.keys(binding.fields).sort(), ["body", "lines", "title"]);
    assert.ok(check(plan({})).valid);
    assert.ok(check(plan(fields)).valid);
    const block = compose(plan(fields)).pages[0].blocks.at(-1);
    assert.equal(block.type, "ui_transition");
    assert.equal(block.title, fields.title);
    assert.equal(block.body, fields.body);
    assert.equal(block.lines, fields.lines);
  });

  test(target + " rejects an incomplete or misleading transition", () => {
    for (const bad of [
      { ...fields, body: "slide" },
      { ...fields, lines: "Seule | Vue" },
      { ...fields, lines: "Une | A\nune | B" },
      { ...fields, lines: "Une | A\nUne\u200b | B" },
      { ...fields, lines: "Une | A\nDeux | B\nTrois | C\nQuatre | D\nCinq | E\nSix | F\nSept | G" },
      { ...fields, onTransitionEnd: "publish" },
      { ...fields, title: "\u200b" },
    ]) assert.throws(() => compose(plan(bad)));
  });
}
