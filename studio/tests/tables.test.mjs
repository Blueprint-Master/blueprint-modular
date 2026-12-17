import test from "node:test";
import assert from "node:assert/strict";
import { compose, info } from "../src/planner.js";

const make = (name, fields, target = "site") => compose({
  target, title: "Atelier", components: [{ name: "bpm." + name, fields }],
});
const matrix = "Zone|Mois|Pièces\nA|I|0\nA|I|+2\nB|II|-10";
for (const [name, fields] of [
  ["exportButton", { lines: "Code|Lieu\n001|Lille", body: "quartiers-2" }],
  ["dataExplorer", { lines: "Code|Lieu\n001|Lille", value: "2" }],
  ["pivotTable", { lines: matrix + "\nA|II|4\nB|I|2", body: "sum" }],
]) {
  test(name + " binds editable fields on every target", () => {
    const binding = info("bpm." + name).studio;
    assert.equal(binding.insertable, true);
    assert.equal(binding.sampleOnly, false);
    for (const target of ["site", "app", "desktop", "extension"]) {
      const block = make(name, fields, target).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + name);
      for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
    }
  });
  test(name + " rejects ambiguous or malformed columns and excess rows", () => {
    for (const lines of ["A|B|C", "A|B|C\nx|y", "É|e\u0301|C\nx|y|3",
      "A|B|C\nx||2", "A|B|C" + "\nx|y|3".repeat(201)]) {
      assert.throws(() => make(name, { lines }));
    }
  });
}

test("explorer page size is a bounded integer", () => {
  for (const value of ["0", "51", "1.5", "1e1"]) assert.throws(() => make("dataExplorer", { value }));
  make("dataExplorer", { value: "50" });
});

test("pivot keeps repeated observations and distinguishes missing from measured zero", () => {
  assert.throws(() => make("pivotTable", { lines: matrix, body: "sum" }), /absents/);
  for (const body of ["avg", "min", "max"]) make("pivotTable", { lines: matrix, body });
  assert.throws(() => make("pivotTable", { body: "guess" }));
  for (const row of ["Total|I|0", "A|Total|2", "a|I|1", "A|i|1", "A|I|NaN",
    "A|I|1.2", "A|I|1,000", "A|I|2e2", "A|I|-1000000001"]) {
    assert.throws(() => make("pivotTable", { lines: matrix + "\n" + row, body: "avg" }));
  }
});

test("exportButton accepts a local table only and requires a portable basename", () => {
  for (const body of ["../out", "a.txt", "a/b", "LPT1", "nul", "x".repeat(49)])
    assert.throws(() => make("exportButton", { body }));
  for (const lines of ["__proto__\na", "X\na\u0000b", "A|B\nC|", "a|A\n1|2"])
    assert.throws(() => make("exportButton", { lines }));
  assert.throws(() => make("exportButton", { url: "https://example.invalid" }));
  make("exportButton", { body: "A", lines: "Code\n001" });
});
