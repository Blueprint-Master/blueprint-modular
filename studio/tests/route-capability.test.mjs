import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { check, prepare } from "../src/bridge.js";

const protocol = JSON.parse(readFileSync(
  new URL("./fixtures/route-capability-137.json", import.meta.url),
  "utf8",
));

for (const target of protocol.targets) {
  for (const [id, intent, expected] of protocol.cases) {
    test(`${target} · route capability · ${id}`, () => {
      const prepared = prepare(target, [intent]);
      assert.equal(prepared.steps[0].options[0].name, "bpm.routePlanner");
      if (expected === "ready") {
        assert.equal(prepared.steps[0].action, "ready");
        assert.deepEqual(prepared.example.components, [{ name: "bpm.routePlanner" }]);
        assert.equal(check(prepared.example).valid, true);
      } else {
        assert.equal(prepared.steps[0].action, "integrate");
        assert.equal(prepared.example, null);
        assert.deepEqual(prepared.controls, []);
      }
    });
  }
}
