import { expect, test } from "vitest";
import { check, prepare } from "../studio/src/bridge.js";
import { plan } from "../studio/src/planner.js";
import compounds from "../studio/tests/fixtures/route-capability-compounds-137.json";
import indirect from "../studio/tests/fixtures/route-indirect-144.json";
import mixedQualifiers from "../studio/tests/fixtures/route-mixed-qualifiers-144.json";
import guidance from "../studio/tests/fixtures/route-guidance-145.json";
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

for (const target of guidance.targets) {
  for (const [id, intents, actions, guidedPositions] of guidance.cases) {
    test(`${target} · route guidance · ${id}`, () => {
      const prepared = prepare(target, intents);
      const planned = plan(intents, target);
      expect(prepared.steps.map((s) => s.action)).toEqual(actions);
      expect(prepared.steps.filter((s) => s.guidance).map((s) => s.position)).toEqual(guidedPositions);
      for (const [i, step] of prepared.steps.entries()) {
        if (guidedPositions.includes(i + 1)) {
          expect(step.reason).toBe("route-service-unavailable");
          expect(planned.steps[i].reason).toBe(step.reason);
          expect(step.guidance?.recovery).toContain("coordonnées fournies");
        } else {
          expect(step).not.toHaveProperty("reason");
          expect(step).not.toHaveProperty("guidance");
        }
      }
      if (actions.every((action) => action === "ready")) {
        expect(check(prepared.example).valid).toBe(true);
      } else {
        expect(prepared.example).toBeNull();
        expect(planned.components).toBeNull();
      }
    });
  }
}
