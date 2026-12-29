import test from "node:test";
import assert from "node:assert/strict";
import { check } from "../src/bridge.js";
import { compose } from "../src/planner.js";
import { auditProduct, validate } from "../src/engine.js";

const dates = "2026-03-10 | 9\n2026-03-01 | 2\n2026-03-04 | 7,25";
const plan = (target, fields, name = "bpm.lineChart") => ({
  target, title: "Trajectoire", components: [{ name, fields: { title: "Observations", unit: "kg", ...fields } }],
});

for (const target of ["site", "app", "desktop", "extension"]) {
  test(target + " accepts a specified civil date axis and preserves the source rows", () => {
    const input = plan(target, { axis: "date", lines: dates });
    assert.ok(check(input).valid);
    const restored = validate(JSON.parse(JSON.stringify(compose(input))));
    assert.equal(restored.pages[0].blocks.at(-1).lines, dates);
    assert.deepEqual(auditProduct(restored), []);
  });
  test(target + " still reopens projects whose line chart has no axis", () => {
    const project = compose(plan(target, { lines: "Lun | 2\nVen | 9" }));
    const block = project.pages[0].blocks.at(-1);
    delete block.axis;
    assert.ok(validate(project));
    assert.deepEqual(auditProduct(project), []);
    assert.equal(Object.hasOwn(block, "axis"), false);
  });
}

for (const invalid of ["2026-02-29", "2024-02-30", "0000-01-01", "2026-3-01", "2026-03-01T00:00:00Z", "01/03/2026", "2026-03-04", "Lun", "1e10"]) {
  test("rejects a malformed or duplicate date: " + invalid, () => {
    assert.throws(() => check(plan("site", { axis: "date", lines: invalid + " | 1\n2026-03-04 | 2" })));
  });
}

test("accepts a leap day and rejects a date with no observation", () => {
  assert.ok(check(plan("site", { axis: "date", lines: "2024-02-29 | 0\n2024-03-01 | 2" })).valid);
  assert.throws(() => check(plan("site", { axis: "date", lines: "2024-02-29 | \n2024-03-01 | 2" })));
});
test("rejects unknown axes, bar chart axes and undeclared comparison fields", () => {
  assert.throws(() => check(plan("site", { axis: "automatic", lines: dates })));
  assert.throws(() => check(plan("site", { axis: "date", lines: dates }, "bpm.barChart")));
  assert.throws(() => check(plan("site", { lines: dates, reference: "4", direction: "higher_is_better" })));
});
