import test from "node:test";
import assert from "node:assert/strict";
import { check } from "../src/bridge.js";
import { compose } from "../src/planner.js";
import { auditProduct, metricComparisonBasis, validate } from "../src/engine.js";

const fields = { title: "Production", value: "2000 | 72,25\n1000 | 20",
  reference: "80", unit: "kg", direction: "higher_is_better" };
const basis = { referenceUnit: "kg", observedPeriod: "2026-12", referencePeriod: "2026-12" };
const plan = (target, properties) => ({ target, title: "Relevé", components: [
  { name: "bpm.metric", fields: { ...fields, ...properties } },
] });
const cases = [
  ["omitted declarations", {}, { status: "abstain", reason: "incomplete" }],
  ["matching", basis, { status: "comparable" }],
  ["matching with outer spaces", { ...basis, referenceUnit: " kg " }, { status: "comparable" }],
  ["different unit", { ...basis, referenceUnit: "g" }, { status: "abstain", reason: "unit" }],
  ["different period", { ...basis, referencePeriod: "2026-11" }, { status: "abstain", reason: "period" }],
  ["partial", { referenceUnit: "kg" }, { status: "abstain", reason: "incomplete" }],
  ["whitespace period", { ...basis, referencePeriod: " " }, { status: "abstain", reason: "incomplete" }],
  ["disabled comparison", { ...basis, direction: "none" }, { status: "disabled" }],
];

for (const target of ["site", "app", "desktop", "extension"]) {
  for (const [label, properties, expected] of cases) {
    test(target + " · " + label, () => {
      const result = check(plan(target, properties));
      assert.equal(result.valid, true);
      assert.deepEqual(result.items[0].comparisonBasis, expected);
      assert.deepEqual(result.items[0].defaults, []);
    });
  }
}

test("historical metric JSON still opens without implicit basis fields", () => {
  const project = compose(plan("site", {}));
  const metric = project.pages[0].blocks.at(-1);
  for (const name of Object.keys(basis)) delete metric[name];
  assert.deepEqual(auditProduct(validate(project)), []);
  assert.ok(Object.keys(basis).every(name => !Object.hasOwn(metric, name)));
  assert.deepEqual(metricComparisonBasis(metric), { status: "legacy" });
});

test("basis fields stay local to comparison components and enforce the existing text constraint", () => {
  assert.throws(() => check(plan("site", { ...basis, referenceUnit: 6 })));
  assert.throws(() => check({ target: "site", title: "Relevé", components: [
    { name: "bpm.barChart", fields: { referenceUnit: "kg" } },
  ] }));
});

test("check attaches each comparison result to its own block after the sample header", () => {
  const request = plan("site", basis);
  request.components.unshift({ name: "bpm.barChart", fields: { lines: "Lun | 2\nMar | 4" } });
  request.components.push(plan("site", { ...basis, referencePeriod: "2026-11" }).components[0]);
  const { items } = check(request);
  assert.equal(Object.hasOwn(items[0], "comparisonBasis"), false);
  assert.deepEqual(items[1].comparisonBasis, { status: "comparable" });
  assert.deepEqual(items[2].comparisonBasis, { status: "abstain", reason: "period" });
});
