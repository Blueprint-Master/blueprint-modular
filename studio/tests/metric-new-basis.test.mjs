import test from "node:test";
import assert from "node:assert/strict";
import { check } from "../src/bridge.js";
import { block, metricComparisonBasis, validate } from "../src/engine.js";
import { compose } from "../src/planner.js";

const fields = { title: "Sorties d’atelier", value: "36,25", unit: "lots", reference: "30", direction: "higher_is_better" };
const basis = { referenceUnit: "lots", observedPeriod: "mois", referencePeriod: "mois" };
const incomplete = { status: "abstain", reason: "incomplete" };

for (const target of ["site", "app", "desktop", "extension"]) {
  const request = f => ({ target, title: "Relevé", components: [{name:"bpm.metric", fields:f}] });

  test(target + " · newly created Metric has empty declarations, without a judgment", () => {
    const fresh = block("metric");
    for (const key of Object.keys(basis)) assert.equal(fresh[key], "");
    assert.deepEqual(metricComparisonBasis(fresh), {status:"disabled"});
    assert.deepEqual(metricComparisonBasis({...fresh, ...fields}), incomplete);
  });

  test(target + " · omission is equivalent to blank comparison declarations", () => {
    for (const input of [fields, {...fields, referenceUnit:"", observedPeriod:"",referencePeriod:""}])
      assert.deepEqual(check(request(input)).items[0].comparisonBasis, incomplete);
    const opened = validate(JSON.parse(JSON.stringify(compose(request(fields)))));
    assert.deepEqual(metricComparisonBasis(opened.pages[0].blocks.at(-1)), incomplete);
  });

  test(target + " · saved historical JSON keeps its fallback and original fields", () => {
    const old = compose(request(fields));
    const metric = old.pages[0].blocks.at(-1);
    for (const key of Object.keys(basis)) delete metric[key];
    const raw = JSON.stringify(old);
    const read = validate(JSON.parse(raw));
    assert.equal(JSON.stringify(read), raw);
    assert.deepEqual(metricComparisonBasis(read.pages[0].blocks.at(-1)), {status:"legacy"});
  });

  test(target + " · explicitly comparable reading and incompatible metadata", () => {
    assert.deepEqual(check(request({...fields,...basis})).items[0].comparisonBasis, {status:"comparable"});
    assert.deepEqual(check(request({...fields,...basis,referencePeriod:"jour"})).items[0].comparisonBasis, {status:"abstain", reason:"period"});
    assert.deepEqual(check(request({...fields,...basis,referenceUnit:"kg"})).items[0].comparisonBasis, {status:"abstain", reason:"unit"});
  });
}
