import test from "node:test";
import assert from "node:assert/strict";
import { names } from "@blueprint-modular/core/selection";
import { info, plan } from "../src/planner.js";
import { targets } from "../src/engine.js";

for (const target of Object.keys(targets)) {
  test("Each Studio label points first to its own component · "+target,()=>{
    for (const name of names) {
      const item=info(name);
      if(!item.studio.insertable) continue;
      const label=item.studio.label;
      const result=plan([label],target);
      assert.equal(result.steps[0].candidates[0]?.name,name,label);
      if (result.components) assert.equal(result.components[0].name,name,label);
    }
  });
}
test("a conflicting or ambiguous label requires confirmation and never adds another component",()=>{
  for (const [label,name] of [["Indicateur","bpm.metric"],["Tableau des vols","bpm.airportBoard"],["Étiquette","bpm.badge"]]) {
    const result=plan([label],"desktop");
    assert.equal(result.components,null);
    assert.equal(result.steps[0].action,"review");
    assert.equal(result.steps[0].candidates[0].name,name);
  }
  assert.equal(plan(["Statut NFC déclaré avec écriture NFC"],"desktop").components,null);
  assert.equal(plan(["verser un paiement par carte bancaire"],"app").components,null);
});
