import test from "node:test";
import assert from "node:assert/strict";
import { check } from "../src/bridge.js";
import { auditProduct, metricComparisonBasis, validate } from "../src/engine.js";
import { compose } from "../src/planner.js";

const observed = { title: "Sorties d’atelier", value: "2000 | 36,25\n1000 | 70", unit: "lots" };
const active = { ...observed, direction: "higher_is_better" };
const declared = { referenceUnit: "lots", observedPeriod: "mois", referencePeriod: "mois" };

for (const target of ["site", "app", "desktop", "extension"]) {
  const plan = fields => ({ target, title: "Point d’atelier", components: [{ name: "bpm.metric", fields }] });
  for (const [description, fields, reference, basis] of [
    ["relevé seul", { ...observed, direction: "none" }, "", { status: "disabled" }],
    ["repère vide, comparaison inactive", { ...observed, reference: "", direction: "none" }, "", { status: "disabled" }],
    ["intervalle, comparaison inactive", { ...observed, reference: "30–50" }, "30–50", { status: "disabled" }],
    ["objectif omis, comparaison active", { ...active, ...declared }, "", { status: "abstain", reason: "reference" }],
    ["objectif vide, comparaison active", { ...active, reference: " ", ...declared }, " ", { status: "abstain", reason: "reference" }],
    ["intervalle, comparaison active", { ...active, reference: "30–50", ...declared }, "30–50", { status: "abstain", reason: "reference" }],
    ["objectif hors représentation", { ...active, reference: "1e999", ...declared }, "1e999", { status: "abstain", reason: "reference" }],
    ["objectif valide sans bases", { ...active, reference: "30" }, "30", { status: "abstain", reason: "incomplete" }],
    ["objectif valide avec bases", { ...active, reference: "30", ...declared }, "30", { status: "comparable" }],
    ["métadonnées divergentes avec objectif valide", { ...active, reference: "30", ...declared, referenceUnit: "kg" }, "30", { status: "abstain", reason: "unit" }],
  ]) {
    test(target + " · " + description, () => {
      const input = plan(fields);
      const project = compose(input);
      const block = project.pages[0].blocks.at(-1);
      assert.equal(block.value, observed.value);
      assert.equal(block.reference, reference);
      assert.deepEqual(metricComparisonBasis(block), basis);
      assert.deepEqual(auditProduct(validate(JSON.parse(JSON.stringify(project)))), []);
      assert.deepEqual(check(input).items[0].comparisonBasis, basis);
    });
  }

  test(target + " · les objectifs et métadonnées ne réparent pas un relevé invalide", () => {
    for (const value of ["1000 | 12\n1000 | 18", "NaN", "1000 | 12 kg"]) {
      assert.throws(() => check(plan({ ...active, ...declared, value, reference: "30" })), /relevés datés valides/);
    }
  });

  test(target + " · projet historique sans direction ni bases", () => {
    const project = compose(plan({ ...observed, reference: "30" }));
    const block = project.pages[0].blocks.at(-1);
    delete block.direction;
    for (const key of Object.keys(declared)) delete block[key];
    assert.deepEqual(metricComparisonBasis(block), { status: "disabled" });
    assert.deepEqual(auditProduct(validate(project)), []);
    assert.equal(block.reference, "30");
  });
}
