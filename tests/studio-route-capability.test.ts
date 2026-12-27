import { expect, test } from "vitest";
import { check, prepare } from "../studio/src/bridge.js";
import protocol from "../studio/tests/fixtures/route-capability-137.json";

for (const target of protocol.targets) {
  for (const [id, intent, expected] of protocol.cases) {
    test(`${target} · route capability · ${id}`, () => {
      const prepared = prepare(target, [intent]);
      expect(prepared.steps[0].options[0]?.name).toBe("bpm.routePlanner");
      if (expected === "ready") {
        expect(prepared.steps[0].action).toBe("ready");
        expect(prepared.example?.components).toEqual([{ name: "bpm.routePlanner" }]);
        expect(check(prepared.example).valid).toBe(true);
      } else {
        expect(prepared.steps[0].action).toBe("integrate");
        expect(prepared.example).toBeNull();
        expect(prepared.controls).toEqual([]);
      }
    });
  }
}
