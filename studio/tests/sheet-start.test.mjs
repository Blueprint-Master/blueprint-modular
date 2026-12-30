import test from "node:test";
import assert from "node:assert/strict";
import { example } from "../src/sheet.js";
import { readSheetPlan, sheetProject, sheetPrompt } from "../src/sheetProject.js";

test("JSON input cannot silently replace a balance or bypass the input size limit", () => {
  const serialized = JSON.stringify(example("cash"));
  for (const prefix of ['"base":"1",', '"b\\u0061se":"2",', '"kind":"output",', '"lines":"",']) {
    assert.throws(() => readSheetPlan("{" + prefix + serialized.slice(1)), /une seule fois/);
  }
  assert.throws(() => readSheetPlan(serialized.padEnd(30001)), /30 000/);
  assert.deepEqual(readSheetPlan("\uFEFF" + serialized), example("cash"));
});

test("All six AI examples remain valid plans and identify JSON imports in the project", () => {
  for (const en of [true, false]) {
    const { examples } = JSON.parse(sheetPrompt(en));
    for (const { plan } of examples) {
      const prepared = readSheetPlan(JSON.stringify(plan), en);
      const [ , heading, table ] = sheetProject(prepared, en, false, true).pages[0].blocks;
      assert.match(heading.over, /JSON/);
      assert.equal(table.lines, plan.lines);
      assert.deepEqual(table.analysis, { kind: plan.kind, base: plan.base });
    }
  }
});
