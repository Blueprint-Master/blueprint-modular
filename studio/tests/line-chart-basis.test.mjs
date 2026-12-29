import test from "node:test";
import assert from "node:assert/strict";
import { check } from "../src/bridge.js";
import { compose } from "../src/planner.js";
import { auditProduct, validate } from "../src/engine.js";

const dates = "2026-03-10 | 9\n2026-03-01 | 2\n2026-03-04 | 7,25";
const chart = { axis: "date", lines: dates, title: "Relevé", unit: "kg" };
const comparison = { direction: "higher_is_better", reference: "7",
  referenceUnit: "kg", observedPeriod: "jour", referencePeriod: "jour" };
const plan = (target, fields, name = "bpm.lineChart") => ({
  target, title: "Relevés", components: [{ name, fields }],
});
const cases = [
  ["display only", {}, { status: "disabled" }],
  ["matching", comparison, { status: "comparable" }],
  ["different unit", { ...comparison, referenceUnit: "g" }, { status: "abstain", reason: "unit" }],
  ["different period", { ...comparison, referencePeriod: "mois" }, { status: "abstain", reason: "period" }],
  ["incomplete basis", { ...comparison, observedPeriod: "" }, { status: "abstain", reason: "incomplete" }],
  ["invalid reference", { ...comparison, reference: "Infinity" }, { status: "abstain", reason: "reference" }],
  ["ordinal axis", { ...comparison, axis: "legacy" }, { status: "abstain", reason: "axis" }],
];
for (const target of ["site", "app", "desktop", "extension"]) {
  for (const [label, fields, expected] of cases) {
    test(target + " · " + label, () => {
      const request = plan(target, { ...chart, ...fields });
      const result = check(request);
      assert.ok(result.valid);
      assert.deepEqual(result.items[0].comparisonBasis, expected);
      assert.deepEqual(result.items[0].defaults, []);
      const restored = validate(JSON.parse(JSON.stringify(compose(request))));
      assert.deepEqual(auditProduct(restored), []);
      assert.equal(restored.pages[0].blocks.at(-1).lines, dates);
    });
  }
}
test("a request for comparison cannot borrow example data or units", () => {
  for (const key of ["axis", "lines", "title", "unit"]) {
    const fields = { ...chart, ...comparison };
    delete fields[key];
    assert.throws(() => check(plan("site", fields)));
  }
});
test("duplicate dates and invalid directions remain structural errors", () => {
  assert.throws(() => check(plan("site", { ...chart, ...comparison, direction: "unknown" })));
  assert.throws(() => check(plan("site", { ...chart, ...comparison, lines: "2026-03-01 | 1\n2026-03-01 | 2" })));
  assert.throws(() => check(plan("site", { ...chart, ...comparison }, "bpm.barChart")));
});
test("historical JSON restores without comparison fields", () => {
  const product = compose(plan("site", chart));
  const block = product.pages[0].blocks.at(-1);
  assert.deepEqual(auditProduct(validate(product)), []);
  assert.ok(Object.keys(comparison).every(key => !Object.hasOwn(block, key)));
});
