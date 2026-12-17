import test from "node:test";
import assert from "node:assert/strict";
import { number, numericProblem, rows, auditProduct, validate } from "../src/engine.js";
import { check } from "../src/bridge.js";
import { compose } from "../src/planner.js";
import { materialize } from "../src/dataGrid.js";

test("decimal fields distinguish zero from underflow and prefixed integers", () => {
  for (const [s, n] of [["0e-4000", 0], ["5e-324", Number.MIN_VALUE],
    [" -0,25 ", -0.25], ["+.5", 0.5], ["2.", 2], ["2,5e2", 250]]) {
    assert.equal(number(s), n);
  }
  for (const s of [null, 1, "", " ", "0x12", "0o10", "0b010", "1e-999",
    "-1,1e-400", "1e999", "Infinity", "1 000", "1,2.3", "1e", "1_000"])
    assert.ok(Number.isNaN(number(s)), String(s));
});

for (const target of ["app", "site", "desktop", "extension"]) {
  const plan = (name, fields) => ({ target, title: "Test", components: [{ name: "bpm." + name, fields }] });
  test(target + " · never silently drop a series column", () => {
    for (const name of ["lineChart", "barChart", "metricRow"]) {
      const lines = "Lun | 1,2\nMar | 2";
      assert.equal(check(plan(name, { lines })).valid, true);
      const project = compose(plan(name, { lines }));
      const b = project.pages[0].blocks.at(-1);
      b.lines += name === "metricRow" ? " | kg | prix" : " | kg";
      assert.equal(validate(project), project);
      assert.match(numericProblem(b, rows(b.lines)), /Ligne 2/);
      assert.ok(auditProduct(project).length);
      assert.throws(() => check(plan(name, { lines: b.lines })));
      assert.throws(() => check(plan(name, { lines: "A | 0x10\nB | 2" })));
    }
    assert.ok(check(plan("metricRow", {lines:"Livrés | 10 | kg"})).valid);
  });
  test(target + " · progress and measurements require representable values", () => {
    for (const value of ["0x10", "1e-999", "0o11"]) {
      for (const name of ["progress", "metric"])
        assert.throws(() => check(plan(name, { value })));
      assert.throws(() => check(plan("progress", { value:"1", reference:value })));
    }
    assert.equal(check(plan("progress", {value:"0",reference:"0,1"})).valid, true);
  });
}

test("grid and local preview use the same decimal contract", () => {
  for (const type of ["lineChart", "barChart"]) {
    const d = { type, title:"Essai", unit:"kg", cells:[["A","0x20"],["B","12"]] };
    assert.throws(() => materialize(d));
    d.cells[0][1] = "2,5";
    assert.ok(materialize(d).lines.includes("2,5"));
  }
  for (const type of ["progress","quantityStepper","range"]) {
    assert.ok(numericProblem({type, value:"0x10", reference:"100"}, []));
    assert.equal(numericProblem({type, value:"0", reference:"100"}, []), "");
  }
});
