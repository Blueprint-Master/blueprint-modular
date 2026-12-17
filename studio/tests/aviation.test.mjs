import test from "node:test";
import assert from "node:assert/strict";
import { bpm } from "@blueprint-modular/core/essentials";
import { check, prepare } from "../src/bridge.js";
import { compose, info, find } from "../src/planner.js";

const marker = { title: "Exemple", body: "drone", value: "359" };
const panel = { title: "Essai", body: "Lecture locale", lines: "-90|180|0|-10|0|-100" };

for (const target of ["site", "app", "desktop", "extension"]) {
  for (const [kind, fields] of Object.entries({ aircraftMarker: marker, flightInstruments: panel })) {
    const name = "bpm." + kind;
    const plan = data => ({ target, title: "Vol", components: [{ name, fields: data }] });
    test(target + " " + kind + " uses exact data or the whole example", () => {
      assert.equal(typeof bpm[kind], "function");
      assert.ok(info(name).studio.insertable && !info(name).studio.sampleOnly);
      assert.ok(check(plan({})).valid);
      assert.ok(check(plan(fields)).valid);
      const block = compose(plan(fields)).pages[0].blocks.at(-1);
      assert.equal(block.type, "ui_" + kind);
      for (const [key, value] of Object.entries(fields)) {
        assert.equal(block[key], value);
        const partial = { ...fields };
        delete partial[key];
        assert.throws(() => check(plan(partial)));
        assert.throws(() => check(plan({ ...fields, [key]: "" })));
      }
    });
    test(target + " " + kind + " rejects misleading inputs", () => {
      const bad = kind === "aircraftMarker"
        ? [{ body: "plane" }, ...["360", "-1", "3.5", "1e2", "0xf"].map(value => ({ value }))]
        : ["91|0|0|0|0|0", "0|-181|0|0|0|0", "0|0|360|0|0|0",
          "0|0|0|100000|0|0", "0|0|0|0|-1|0", "0|0|0|0|0|-10000",
          "0|0|0|0||0", "1|2|3|4|5", "1|2|3|4|5|6|7", "0|0|0|0|0|1e2",
          panel.lines + "\n" + panel.lines].map(lines => ({ lines }));
      for (const change of [...bad, { title: "\u200b" }, { body: " " }, { title: "\u0000" }, { body: "\b" }])
        assert.throws(() => check(plan({ ...fields, ...change })));
    });
  }
}

test("a static display never satisfies explicit requests for a connection", () => {
  for (const target of ["site", "app", "desktop", "extension"]) {
    for (const query of [
      "Brancher les instruments de vol aux capteurs en temps réel",
      "Connect bpm.flightInstruments to live telemetry over WebSocket",
      "Synchroniser bpm.aircraftMarker avec un flux GPS en direct",
      "Afficher le profil de vol en direct à partir du GPS",
    ]) {
      assert.equal(find(query, target).status, "unmatched");
      const result = prepare(target, ["bpm.title", query]);
      assert.equal(result.steps[1].action, "unmatched");
      assert.equal(result.example, null);
    }
  }
});
