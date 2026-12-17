import test from "node:test";
import assert from "node:assert/strict";
import { bpm } from "@blueprint-modular/core/essentials";
import { check, prepare } from "../src/bridge.js";
import { compose, info } from "../src/planner.js";

const examples = {
  alarmPanel: { title: "Atelier", lines: "p1|critical|2024-02-29T15:40:00Z|active|Test" },
  modelSelector: { title: "Choix", body: "m2", lines: "m1|Simple|constructor\nm2|Simple|__proto__" },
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
      const bad = kind === "alarmPanel" ? [
        fields.lines.replace("2024", "2025"), fields.lines.replace("active", "resolved"),
        fields.lines.replace("Z", ""), fields.lines.replace("critical", "auto"),
        fields.lines + "\n" + fields.lines.replace("p1", "P1"),
      ] : [
        "m2|Single|A", "m2|A|B\nm3|a|b", "m2|A|B\nM2|C|D", "m1|A|B\nm3|C|D",
      ];
      for (const lines of [...bad, fields.lines + "|extra"])
        assert.throws(() => compose(plan({ ...fields, lines })));
    });
  }
  test(target + " cannot replace a service request with a local control", () => {
    for (const intent of ["Email all active alarms from the alarm panel to the night shift.",
      "Run inference with each model in the model selector and compare responses."]) {
      const result = prepare(target, ["bpm.alarmPanel", intent]);
      assert.equal(result.steps[1].action, "unmatched");
      assert.equal(result.example, null);
    }
  });
}
