import test from "node:test";
import assert from "node:assert/strict";
import { compose, info } from "../src/planner.js";

const make = (name, lines, target = "site") => compose({
  target, title: "Atelier", components: [{ name: "bpm." + name, fields: { lines } }],
});

for (const [name, lines] of [
  ["orgChart", "A | Chef | —\nB | Appui | A"],
  ["drillDown", "Nord | Pont | 0\nSud | Pont | 4"],
]) {
  test(name + " preserves structured rows on every target", () => {
    assert.equal(info("bpm." + name).studio.insertable, true);
    for (const target of ["site", "app", "desktop", "extension"]) {
      const block = make(name, lines, target).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + name);
      assert.equal(block.lines, lines);
    }
  });
}

test("orgChart rejects missing parents, cycles, collisions and overflow", () => {
  for (const lines of [
    "A|x|—", "A|x|—\nB|y|C", "A|x|—\nB|y|—", "A|x|B\nB|y|A",
    "A|x|—\nB|y|B", "A|x|—\nB||A", "A|x|—\na|y|A",
    "É|x|—\nE\u0301|y|É", "A|x|—\nB|y|A|z", "A|x|—\n—|x|A",
    "A|x|—\nB|y|A\nC|y|B\nD|y|C\nE|y|D\nF|y|E",
    "A|x|—\nB|" + "x".repeat(49) + "|A",
    "A|x|—\n" + Array.from({length: 30}, (_, i) => i + "|x|A").join("\n"),
  ]) assert.throws(() => make("orgChart", lines), lines);
});

test("drillDown rejects incomplete rows and ambiguous names", () => {
  for (const lines of [
    "A|B", "A||1", "A|B|", "A|B|1|2", "A|B|1\nA|b|2",
    "A|B|1\na|C|2", "A|B|" + "x".repeat(81),
    Array.from({length: 101}, (_, i) => "A|" + i + "|0").join("\n"),
  ]) assert.throws(() => make("drillDown", lines), lines);
});
