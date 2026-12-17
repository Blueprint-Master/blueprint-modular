import test from "node:test";
import assert from "node:assert/strict";
import { compose, info } from "../src/planner.js";

const make = (name, lines, target = "site") => compose({
  target, title: "Atelier", components: [{ name: "bpm." + name, fields: { lines } }],
});

for (const [name, lines] of [
  ["decisionTree", "Projet|Image|Format\nProjet|Texte|Lettre\nFormat|Petit|Carte\nFormat|Grand|Affiche"],
  ["wizardForm", "Papier|Mat|Satin\nFormat|A4|A5"],
]) {
  test(name + " binds editable choices on every target", () => {
    const binding = info("bpm." + name).studio;
    assert.equal(binding.insertable, true);
    assert.equal(binding.sampleOnly, false);
    for (const target of ["site", "app", "desktop", "extension"]) {
      const block = make(name, lines, target).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + name);
      assert.equal(block.lines, lines);
    }
  });
}

test("a local tree needs connected and unambiguous choices, no cycles or multiple parents", () => {
  for (const lines of [
    "A|x|B", "A|x|B\nA|y|A", "A|x|B\nA|X|C", "A|x|B\nA|y|C\nC|x|A\nC|y|D",
    "A|x|B\nA|y|C\nC|x|B\nC|y|D", "A|x|B\nA|y|C\nD|x|E\nD|y|F",
    "A|x|B\nA|y|b", "A|x|B\nA|y|C\nB|x|D\nB|y|E\nC|x|F\nC|y|G",
  ]) assert.throws(() => make("decisionTree", lines), lines);
});

test("wizard requires distinct steps and at least two unambiguous options per step", () => {
  for (const lines of [
    "A|x|y", "A|x|y\nB|z", "A|x|y\nB|x|X", "É|x|y\ne\u0301|x|y",
    "A|x|y\nB||z", "A|x|y\nB|1|2|3|4|5|6|7|8|9",
    "A|x|y\nB|x|y\nC|x|y\nD|x|y\nE|x|y\nF|x|y",
  ]) assert.throws(() => make("wizardForm", lines), lines);
});
