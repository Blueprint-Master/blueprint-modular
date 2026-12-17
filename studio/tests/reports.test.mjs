import test from "node:test";
import assert from "node:assert/strict";
import { bpm } from "@blueprint-modular/core/essentials";
import { check, prepare } from "../src/bridge.js";
import { compose, info } from "../src/planner.js";

const examples = {
  reportPage: { title: "Atelier", body: "Épreuve", lines: "heading|Lot\ntext|Essai\nkpi|Code|004" },
  printLayout: { title: "Note", body: "landscape", lines: "| Alpha || Bravo |\n\nFin", alt: "Bon 4" },
};
for (const target of ["site", "app", "desktop", "extension"]) {
  for (const [kind, fields] of Object.entries(examples)) {
    const name = "bpm." + kind;
    const plan = data => ({ target, title: "Série", components: [{ name, fields: data }] });
    test(target + " " + kind + " retains literal content or the whole example", () => {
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
    test(target + " " + kind + " rejects malformed layouts", () => {
      if (kind === "printLayout") {
        assert.throws(() => check(plan({ ...fields, body: "A3" })));
        assert.ok(check(plan({ ...fields, body: "portrait" })).valid);
      } else {
        for (const lines of ["heading", "kpi|A|", "kpi|A|5|6", "chart|B", "text|a|b",
          "text|\u200b", "text|x\n".repeat(21)])
          assert.throws(() => check(plan({ ...fields, lines })));
        assert.ok(check(plan({ ...fields, lines: "text|x\n".repeat(20) })).valid);
      }
    });
  }
  test(target + " no remote printer or publication service", () => {
    for (const intent of ["Queue this print layout on the warehouse printer tonight.",
      "Make this report page public at our investor portal URL."]) {
      const result = prepare(target, ["bpm.printLayout", intent]);
      assert.equal(result.steps[1].action, "unmatched");
      assert.equal(result.example, null);
    }
  });
}
