import test from "node:test";
import assert from "node:assert/strict";
import { core, targets, mode, validate } from "../src/engine.js";
import { trial } from "../src/trial.js";
test("Every public control opens the requested adapter and survives a round trip", () => {
  const keys = Object.values(core);
  assert.equal(new Set(keys).size, 188);
  for (const name of keys) for (const target of Object.keys(targets))
    for (const tone of ["light", "dark"]) for (const en of [true,false]) {
      const project = trial("trial:" + [target,tone,name].join(":"), en);
      const copy = validate(JSON.parse(JSON.stringify(project)));
      assert.equal(copy.lang, en ? "en" : "fr");
      assert.equal(copy.target, target);
      assert.equal(mode(copy), tone);
      assert.equal(core[copy.pages[0].blocks[0].type], name);
    }
});
test("A trial accepts only up to three distinct known names and never overwrites a project", () => {
  const key = "trial:app:dark:metric:lineChart:table";
  const a = trial(key), b = trial(key);
  assert.notEqual(a.id,b.id);
  assert.deepEqual(a.pages[0].blocks.map(x=>core[x.type]), ["metric","lineChart","table"]);
  for (const bad of [null, key + ":input", "trial:site:dark:constructor",
    "trial:app:light:metric:metric","trial:__proto__:light:metric","trial:app:light",
    "trial:site:dark:metric:<script>","trial:site:default:button"]) assert.equal(trial(bad),null);
});

import { weekNames } from "../src/week.js";
import { metricComparisonBasis, rows } from "../src/engine.js";

test("The five records, weekly total and export agree, including a real zero", () => {
  for (const en of [false, true]) for (const stopped of [false, true]) {
    const prefix = "trial:app:dark:" + (stopped ? "~stop:" : "");
    const read = suffix => trial(prefix+suffix, en).pages[0].blocks;
    const [metric, chart, table] = read("metric:lineChart:table");
    const values = rows(chart.lines).map(r=>Number(r[1]));
    assert.deepEqual(values, [43, 56, stopped ? 0 : 52, 69, 76]);
    assert.deepEqual(rows(table.lines).slice(1), rows(chart.lines));
    assert.equal(rows(chart.lines)[2][0], en ? "Wed" : "Mer");
    assert.equal(Number(metric.value), values.reduce((a,b)=>a+b,0));
    assert.equal(metric.unit, chart.unit);
    assert.equal(metric.reference, "300");
    assert.equal(metricComparisonBasis(metric).status, "comparable");
    const [out, grid, progress] = read("exportButton:dataExplorer:progressRing");
    assert.equal(out.lines, grid.lines);
    assert.equal(grid.lines, table.lines);
    assert.equal(progress.value, metric.value);
    assert.equal(progress.reference, metric.reference);
    assert.deepEqual(read("table:metric:lineChart").map(b=>b.lines), [table.lines, undefined, chart.lines]);
    const [third, shared, other] = read("metric:table:input");
    assert.equal(third.value, metric.value);
    assert.equal(shared.lines, table.lines);
    assert.deepEqual({...other,id:"trial0"},trial("trial:app:dark:input",en).pages[0].blocks[0]);
  }
});

test("Curated pairs preserve each control, target, tone and language after a Studio copy", () => {
  assert.equal(weekNames.length, 16);
  for (const first of weekNames) for (const second of weekNames) if (first !== second)
    for (const en of [false,true]) for (const [target,tone] of [["app","dark"],["site","light"]])
      for (const scenario of ["","~stop:"]) {
        const p = trial(`trial:${target}:${tone}:${scenario}${first}:${second}`, en);
        const copy = validate(JSON.parse(JSON.stringify(p)));
        assert.equal(copy.lang, en ? "en" : "fr");
        assert.equal(copy.target, target);
        assert.equal(mode(copy), tone);
        assert.deepEqual(copy.pages, p.pages);
        assert.deepEqual(copy.pages[0].blocks.map(x=>core[x.type]), [first,second]);
      }
});

test("A week never overrides standalone defaults or accepts arbitrary data", () => {
  const before = trial("trial:site:light:table").pages[0].blocks;
  const p = trial("trial:site:light:~stop:table:metric");
  p.pages[0].blocks[0].lines="private";
  assert.deepEqual(trial("trial:site:light:table").pages[0].blocks,before);
  assert.notEqual(trial("trial:site:light:~stop:table:metric").pages[0].blocks[0].lines,"private");
  for (const bad of ["~stop:metric", "~stop:table:input", "~stop:metric:table:input:textarea",
    "~stop:metric:metric", "metric:table:~stop", "~stop:metric:table:~stop", "~stop:constructor:table",
    "~stop:metric:table:__proto__", "~stop:input:button", "~999:metric:table", "metric:table:244"])
    assert.equal(trial("trial:site:dark:"+bad), null);
});
