import test from "node:test";
import assert from "node:assert/strict";
import { bpm } from "@blueprint-modular/core/essentials";
import { check, prepare } from "../src/bridge.js";
import { compose, info } from "../src/planner.js";

for (const target of ["site", "app", "desktop", "extension"]) {
  for (const kind of ["topNav", "contextMenu"]) {
    const name = "bpm." + kind;
    const plan = fields => ({ target, title: "Essai", components: [{ name, fields }] });
    const fields = { title: "Guide", lines: "Hiver | Neige\nÉté | Soleil" };
    test(target + " " + kind + " accepts a whole example or a complete configuration", () => {
      assert.equal(typeof bpm[kind], "function");
      assert.ok(info(name).studio.insertable && !info(name).studio.sampleOnly);
      assert.ok(check(plan({})).valid && check(plan(fields)).valid);
      const x = compose(plan(fields)).pages[0].blocks.at(-1);
      assert.equal(x.type, "ui_" + kind);
      assert.equal(x.title, fields.title);
      assert.equal(x.lines, fields.lines);
      assert.ok(check(plan({ ...fields, lines: Array.from({length: 12}, (_, i) => i + "|a").join("\n") })).valid);
    });
    test(target + " " + kind + " rejects partial, inconsistent or bound sections", () => {
      for (const bad of [{ title: "Guide" }, { lines: fields.lines }, { ...fields, title: "\u200b" }])
        assert.throws(() => check(plan(bad)));
      for (const lines of ["a|b", "|a\nb|c", "a|b\n\nc|d", "a|b\nc|d|e",
        "é|1\n E\u0301 |2", "a|b\nc|\u200b", "a|b\nc|d\0", true,
        Array.from({length: 13}, (_, i) => i + "|a").join("\n")])
        assert.throws(() => compose(plan({ ...fields, lines })));
      for (const key of ["onSelect", "onClick", "endpoint", "href", "url"])
        assert.throws(() => compose(plan({ ...fields, [key]: "x" })));
    });
  }
  test(target + " withholds local selectors when external effects are requested", () => {
    for (const intent of ["Top navigation bar to open the store in a new tab.",
      "Use a context menu to email this invoice to the customer."]) {
      const result = prepare(target, ["bpm.topNav", intent]);
      assert.equal(result.steps[1].action, "unmatched");
      assert.equal(result.example, null);
    }
  });
}
