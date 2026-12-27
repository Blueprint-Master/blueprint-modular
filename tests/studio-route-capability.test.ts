import { expect, test } from "vitest";
import { check, prepare } from "../studio/src/bridge.js";
import compounds from "../studio/tests/fixtures/route-capability-compounds-137.json";
import indirect from "../studio/tests/fixtures/route-indirect-144.json";
import mixedQualifiers from "../studio/tests/fixtures/route-mixed-qualifiers-144.json";
import protocol from "../studio/tests/fixtures/route-capability-137.json";

for (const { targets, cases } of [
  protocol,
  compounds,
  { targets: indirect.targets, cases: [...indirect.development, ...indirect.holdout] },
  mixedQualifiers,
]) {
  for (const target of targets) {
    for (const [id, intent, expected] of cases) {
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
}
