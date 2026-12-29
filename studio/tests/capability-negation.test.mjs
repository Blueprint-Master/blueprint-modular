import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { check, prepare } from "../src/bridge.js";

const protocol = JSON.parse(readFileSync(
  new URL("./fixtures/capability-negation-132.json", import.meta.url),
  "utf8",
));

for (const target of protocol.targets) {
  for (const [id, intent, expected, name] of protocol.cases) {
    test(`${target} · ${id}`, () => {
      const prepared = prepare(target, [intent]);
      if (expected === "ready") {
        assert.equal(prepared.steps[0].action, "ready");
        assert.deepEqual(prepared.example.components, [{ name }]);
        assert.equal(check(prepared.example).valid, true);
      } else {
        assert.notEqual(prepared.steps[0].action, "ready");
        assert.equal(prepared.example, null);
        assert.deepEqual(prepared.controls, []);
      }
    });
  }
}

test("a missing service blocks the whole example while preserving ready positions", () => {
  const prepared = prepare("extension", [
    "bpm.pdfViewer sans OCR ni téléchargement",
    "bpm.map sans tuiles mais afficher le trafic en direct",
    "bpm.chat",
  ]);
  assert.equal(prepared.example, null);
  assert.deepEqual(prepared.steps.map(s => [s.position, s.action]), [
    [1, "ready"], [2, "integrate"], [3, "ready"],
  ]);
  assert.deepEqual(prepared.controls.map(x => x.name).sort(), [
    "bpm.chat", "bpm.pdfViewer",
  ]);
});
