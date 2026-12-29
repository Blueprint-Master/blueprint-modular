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
