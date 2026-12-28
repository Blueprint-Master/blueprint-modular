import { test } from "vitest";
import assert from "node:assert/strict";
import { interpret } from "../components/bpm/interpret";
const policy = { reference: 0, neutralBand: 0, direction: "higher_is_better" as const };
const series = (base: number, step: number, n: number) =>
  Array.from({length:n}, (_,t) => ({t, v:base + step*t}));

test("constant readings stay flat even at large offsets", () => {
  for (const base of [1e12, -1e12, 0.1, 1e307])
    for (let n=2; n<=100; n++)
      assert.equal(interpret(series(base,0,n),policy).trend?.status,"flat");
});
test("small changes retain their direction and magnitude", () => {
  for (const step of [0.001953125,-0.001953125]) {
    const points = series(1e12,step,14).reverse();
    const trend = interpret(points,policy).trend!;
    assert.ok(Math.abs(trend.slope - step*13) < 1e-12);
    assert.equal(trend.status,step>0 ? "improving" : "worsening");
    assert.equal(points[0].t,13);
  }
});
test("overflow and duplicate dates still abstain", () => {
  for (const t of [0,1])
    assert.equal(interpret([{t:0,v:-1e308},{t,v:1e308}],policy).level.status,"abstain");
});

test("invalid locale, precision and non-finite numbers", async () => {
  const { measureFormat } = await import("../components/bpm/measure-format");
  const {locale,fixed} = measureFormat("fr_FR",false);
  assert.equal(locale,"fr-FR");
  for (const precision of [-1,1.5,NaN,101,Infinity])
    assert.equal(fixed(12.25,precision),"12,25");
  for (const invalid of [NaN,Infinity,-Infinity]) assert.equal(fixed(invalid,2),"—");
  assert.equal(measureFormat("en-US",true).fixed(1234.5,2),"1,234.50");
  assert.equal(measureFormat("de-DE",true).fixed(1234.5,2),"1.234,50");
});
