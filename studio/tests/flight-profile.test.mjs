import test from "node:test";
import assert from "node:assert/strict";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info } from "../src/planner.js";

const name = "bpm.flightProfile";
test("flightProfile links to an interactive Core renderer", () => {
  assert.equal(typeof bpm.flightProfile, "function");
  const link = info(name).studio;
  assert.equal(link.insertable, true);
  assert.equal(link.sampleOnly, false);
  assert.deepEqual(Object.keys(link.fields).sort(), ["lines", "title"]);
});

for (const target of ["site", "app", "desktop", "extension"]) {
  const plan = lines => ({ target, title: "Essai", components: [
    { name, fields: { title: "Relief", lines } },
  ] });
  test(target + " preserves labels and signed observations", () => {
    const lines = "Vallée | 1 | -10\nCol | 2 | 900";
    assert.ok(check(plan(lines)).valid);
    const block = compose(plan(lines)).pages[0].blocks.at(-1);
    assert.equal(block.type, "ui_flightProfile");
    assert.equal(block.lines, lines);
  });
  test(target + " refuses partial, ambiguous and unordered profiles", () => {
    for (const lines of [
      "A|0|1", "A|1|0\nB|1|10", "A|5|100\nB|3|10", "A|0|\nB|2|15",
      "A|0|1\nB|2|15|m", "A|0|1\na|2|15", "A|0|1\nB|2|1e2",
      "A|0|1\nB|0x10|15", "A|0|1\nB|2|100000",
      "A A|0|1\nA  A|1|2", "A|0|1\n\u200b|1|2",
      Array.from({length: 51}, (_, i) => "P"+i+"|"+i+"|1").join("\n"),
    ]) assert.throws(() => check(plan(lines)), lines);
  });
}
