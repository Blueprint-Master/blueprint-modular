import test from "node:test";
import assert from "node:assert/strict";
import { check } from "../src/bridge.js";
import { compose } from "../src/planner.js";
import { auditProduct, validate } from "../src/engine.js";

const series = "2000 | 72,25\n1000 | 20";
const fields = { title: "Relevé", value: series, reference: "80", unit: "kg", direction: "higher_is_better" };
const plan = (target, fields) => ({ target, title: "Recette", components: [{ name: "bpm.metric", fields }] });

for (const target of ["site", "app", "desktop", "extension"]) {
  test(target + " accepts a dated series in the editable value field", () => {
    assert.ok(check(plan(target, fields)).valid);
    const project = compose(plan(target, fields));
    const reopened = validate(JSON.parse(JSON.stringify(project)));
    assert.equal(reopened.pages[0].blocks.at(-1).value, series);
    assert.deepEqual(auditProduct(reopened), []);
  });
  test(target + " retains a scalar project", () => {
    assert.ok(check(plan(target, { ...fields, value: "72,25" })).valid);
  });
}

for (const input of [
  "", "1 | 2\n1 | 3", "01 | 2\n1 | 3", "1.5 | 2", "1e3 | 2",
  "2026-02-30 | 2", "8640000000000001 | 2", "1 | Infinity", "1 | 1e-500",
  "1 | 2 | interne", "1 | 2\n12", "1 | ",
]) {
  test("refuses ambiguous or invalid inputs " + JSON.stringify(input), () => {
    assert.throws(() => check(plan("site", { ...fields, value: input })));
  });
}

test("asks for the comparison fields explicitly when using a series", () => {
  for (const key of ["value", "reference", "title", "unit"]) {
    const incomplete = { ...fields };
    delete incomplete[key];
    assert.throws(() => check(plan("app", incomplete)));
  }
});
