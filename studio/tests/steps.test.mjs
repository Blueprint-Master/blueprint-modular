import test from "node:test";
import assert from "node:assert/strict";
import { compose, info } from "../src/planner.js";

const make = (name, fields, target = "site") => compose({
  target, title: "Atelier", components: [{ name: "bpm." + name, fields }],
});

for (const [name, fields, simulated] of [
  ["empty", { title: "En attente" }, false],
  ["splitView", { lines: "Avant | 0\nAprès | 1" }, false],
  ["flowDiagram", { lines: "A|x|B\nB|y|C" }, true],
  ["stateMachine", { lines: "A|x|B\nA|y|C\nB|z|A" }, true],
]) {
  test(name + " binds editable fields on every target", () => {
    const binding = info("bpm." + name).studio;
    assert.equal(binding.insertable, true);
    assert.equal(binding.sampleOnly, simulated);
    for (const target of ["site", "app", "desktop", "extension"]) {
      const block = make(name, fields, target).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + name);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
    }
  });
}

test("splitView needs two distinct, complete panes", () => {
  for (const lines of ["A|1", "A|1\nB|2\nC|3", "A|1\na|2", "A|1\nB|", "A|1\nB|2|3", "A|1\nB|" + "x".repeat(81)])
    assert.throws(() => make("splitView", { lines }), lines);
});

test("no orphan, duplicate, ambiguous action, self loop or overflow", () => {
  for (const name of ["flowDiagram", "stateMachine"]) {
    for (const lines of [
      "A|Restart|B", "A|recommencer|B", "A|x", "A||B", "A|x|B|C", "A|x|A", "A|x|a", "A|x|B\nC|y|A",
      "A|x|B\nA|y|B", "A|É|B\nA|e\u0301|C", "A|x|B\nb|y|C", "A|x|B\nB|y|a",
      "A|x|" + "X".repeat(29), "A|" + "x".repeat(37) + "|B",
      "A|x|B\nB|x|C\nC|x|D\nD|x|E\nE|x|F\nF|x|G",
    ]) assert.throws(() => make(name, { lines }), lines);
  }
  for (const lines of ["A|x|B\nB|y|A", "A|x|B\nA|y|C"]) {
    assert.throws(() => make("flowDiagram", { lines }), lines);
    assert.doesNotThrow(() => make("stateMachine", { lines }));
  }
});
