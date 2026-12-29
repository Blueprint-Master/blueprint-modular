import test from "node:test";
import assert from "node:assert/strict";
import { check } from "../src/bridge.js";
import { compose } from "../src/planner.js";
import { auditProduct, validate } from "../src/engine.js";

const value = "2000 | 36,25\n1000 | 70";
const base = {title: "Avancement", value, reference: "50"};
const comparison = {direction: "higher_is_better", comparisonTarget: "80", unit: "lots",
  referenceUnit: "lots", observedPeriod: "mois", referencePeriod: "mois"};
const plan = (target, fields, name = "bpm.progress") => ({
  target, title: "Trajectoire", components: [{name, fields}],
});
const cases = [
  ["display only", {}, {status: "disabled"}],
  ["target beyond gauge maximum", comparison, {status: "comparable"}],
  ["mismatched unit", {...comparison, referenceUnit: "boîtes"}, {status: "abstain", reason: "unit"}],
  ["mismatched period", {...comparison, referencePeriod: "jour"}, {status: "abstain", reason: "period"}],
  ["missing observed unit", {...comparison, unit: ""}, {status: "abstain", reason: "incomplete"}],
  ["missing target", {...comparison, comparisonTarget: ""}, {status: "abstain", reason: "reference"}],
  ["negative target", {...comparison, comparisonTarget: "-1"}, {status: "abstain", reason: "reference"}],
  ["zero target", {...comparison, comparisonTarget: "0"}, {status: "comparable"}],
];
for (const target of ["site", "app", "desktop", "extension"]) {
  for (const [label, fields, expected] of cases) {
    test(target + " · " + label, () => {
      const request = plan(target, {...base, ...fields});
      const result = check(request);
      assert.ok(result.valid);
      assert.deepEqual(result.items[0].comparisonBasis, expected);
      assert.deepEqual(result.items[0].defaults, []);
      const restored = validate(JSON.parse(JSON.stringify(compose(request))));
      assert.deepEqual(auditProduct(restored), []);
      const block = restored.pages[0].blocks.at(-1);
      assert.equal(block.value, value);
      assert.equal(block.reference, "50");
    });
  }
}
test("requiring a judgment may not borrow progression example values", () => {
  for (const key of ["title", "value", "reference"]) {
    const fields = {...base, ...comparison};
    delete fields[key];
    assert.throws(() => check(plan("site", fields)));
  }
});
test("comparison does not allow an invalid maximum or leak into another gauge", () => {
  assert.throws(() => check(plan("app", {...base, ...comparison, reference: "0"})));
  assert.throws(() => check(plan("app", {...base, ...comparison, direction: "sideways"})));
  assert.throws(() => check(plan("app", {...base, ...comparison}, "bpm.progressRing")));
});
test("a historical progression restores without new fields", () => {
  const product = compose(plan("site", base));
  assert.deepEqual(auditProduct(validate(product)), []);
  assert.ok(Object.keys(comparison).every(key => !Object.hasOwn(product.pages[0].blocks.at(-1), key)));
});
