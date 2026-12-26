import test from "node:test";
import assert from "node:assert/strict";
import { check, prepare } from "../src/bridge.js";
import { compose } from "../src/planner.js";
import { auditProduct, validate } from "../src/engine.js";

for (const target of ["site","app","desktop","extension"]) {
  const plan = fields => ({ target, title: "Test", components: [{name:"bpm.metric",fields}] });
  const a = {title:"Latence", value:"85",reference:"60",unit:"ms",direction:"lower_is_better"};
  test(target+" · metric does not invent an objective", () => {
    const prepared = prepare(target,["bpm.metric"]);
    assert.equal(prepared.controls[0].fields.direction,"none");
    assert.match(prepared.controls[0].format,/lower_is_better/);
    assert.ok(check(prepared.example).items[0].defaults.includes("direction"));
    const p = compose(plan({}));
    const block = p.pages[0].blocks.at(-1);
    assert.equal(block.direction,"none");
    delete block.direction;
    assert.deepEqual(auditProduct(validate(p)),[]);
    assert.equal(Object.hasOwn(block,"direction"),false);
    block.direction="up";
    assert.throws(() => validate(p));
    block.direction = "none";
    block.unit = " ";
    assert.equal(auditProduct(p).length, 1);
  });
  test(target+" · require explicit observation inputs and a direction enum", () => {
    assert.equal(check(plan(a)).valid,true);
    for(const k of ["title","unit","value"]) {
      const fields={...a};
      delete fields[k];
      assert.throws(()=>check(plan(fields)));
      assert.throws(()=>check(plan({...a,[k]:" "})));
    }
    for (const direction of ["", "higher", "constructor", "toString", false, null])
      assert.throws(()=>check(plan({...a,direction})));
    for (const value of ["0x20","NaN","1e999","Infinity","1,5,0"])
      assert.throws(()=>check(plan({...a,value})));
  });
}
