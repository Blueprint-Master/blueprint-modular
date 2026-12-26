import test from "node:test";
import assert from "node:assert/strict";
import { check } from "../src/bridge.js";
import { compose } from "../src/planner.js";
import { auditProduct, validate } from "../src/engine.js";

const series = "2000 | 36,25\n1000 | 70";
const plan = (target, value, reference = "50") => ({
  target, title: "Trajectoire",
  components: [{ name: "bpm.progress", fields: { title: "Avancement", value, reference } }],
});

for (const target of ["site", "app", "desktop", "extension"]) {
  test(target + " keeps the raw dated value through the editable project", () => {
    const input = plan(target, series);
    assert.ok(check(input).valid);
    const project = validate(JSON.parse(JSON.stringify(compose(input))));
    assert.equal(project.pages[0].blocks.at(-1).value, series);
    assert.deepEqual(auditProduct(project), []);
  });
  test(target + " preserves existing scalar input and a true zero", () => {
    for (const value of ["0", "36,25", "50"]) assert.ok(check(plan(target, value)).valid);
  });
}

for (const [value, maximum] of [
  ["1000 | 30\n2000 | 60", "50"], ["2000 | -1\n1000 | 30", "50"],
  ["2000 | 1\n2000 | 3", "50"], ["0 | 1\n-0 | 3", "50"],
  ["1.5 | 1", "50"], ["8640000000000001 | 1", "50"],
  ["1 | Infinity", "50"], ["1 | 1e-500", "50"], ["1 | 1 | source", "50"],
  ["1 | ", "50"], ["1 | 1", "0"], ["1 | 1", "1e16"],
]) {
  test("refuses " + JSON.stringify([value, maximum]), () => {
    assert.throws(() => check(plan("app", value, maximum)));
  });
}
