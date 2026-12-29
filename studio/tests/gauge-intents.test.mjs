import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { prepare } from "../src/bridge.js";

const scenarios = JSON.parse(readFileSync(new URL("./gauge-intents.json", import.meta.url), "utf8"));
for (const target of ["site", "app", "desktop", "extension"]) {
  test(`Gauge intent contract in ${target}`, () => {
    for (const [intent, action, name] of scenarios) {
      const prepared = prepare(target, [intent]);
      assert.equal(prepared.steps[0].action, action, intent);
      assert.equal(prepared.steps[0].options[0]?.name ?? null, name, intent);
      assert.equal(Boolean(prepared.example), action === "ready", intent);
    }
  });
}
