import test from "node:test";
import assert from "node:assert/strict";
import { bpm } from "@blueprint-modular/core/essentials";
import { check, prepare } from "../src/bridge.js";
import { compose, info } from "../src/planner.js";

const examples = {
  commentThread: { title: "Relecture", body: "Plume", value: "0" },
  promptInput: { title: "Consigne", body: "Sujet", value: "4000" },
};
for (const target of ["site", "app", "desktop", "extension"]) {
  for (const [kind, fields] of Object.entries(examples)) {
    const name = "bpm." + kind;
    const plan = data => ({ target, title: "Essai", components: [{ name, fields: data }] });
    test(target + " " + kind + " accepts a whole example or the complete configuration", () => {
      assert.equal(typeof bpm[kind], "function");
      assert.ok(info(name).studio.insertable && !info(name).studio.sampleOnly);
      assert.ok(check(plan({})).valid && check(plan(fields)).valid);
      const x = compose(plan(fields)).pages[0].blocks.at(-1);
      assert.equal(x.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) {
        assert.equal(x[key], value);
        const partial = { ...fields };
        delete partial[key];
        assert.throws(() => check(plan(partial)));
        for (const bad of [" ", "\u200b", "\0"])
          assert.throws(() => check(plan({ ...fields, [key]: bad })));
      }
    });
    test(target + " " + kind + " rejects inconsistent records before composition", () => {
      const bad = kind === "commentThread" ? ["-1", "4"] : ["0", "4001"];
      for (const value of [...bad, "01", " 2", "+2", "1.5", "1e2", 1])
        assert.throws(() => compose(plan({ ...fields, value })));
      for (const key of ["onPost", "onSubmit", "endpoint", "account", "token"])
        assert.throws(() => compose(plan({ ...fields, [key]: "x" })));
    });
  }
  test(target + " refuses a publishing or inference request", () => {
    for (const intent of ["Publie mon commentaire sur le fil de commentaires de notre site.",
      "Dans la zone de saisie de prompt, lance une génération de texte par IA."]) {
      const result = prepare(target, ["bpm.commentThread", intent]);
      assert.equal(result.steps[1].action, "unmatched");
      assert.equal(result.example, null);
    }
  });
}
