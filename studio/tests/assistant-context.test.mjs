import test from "node:test";
import assert from "node:assert/strict";
import { compactBrief } from "../src/assistant.js";
import { prepare } from "../src/bridge.js";

test("Preserve diagnostics if position, option or meaning cannot be recovered", () => {
  for (const edit of [
    job => job.steps.pop(),
    job => job.steps[0].position++,
    job => job.steps[0].limitation = "Requires a service",
    job => job.steps[0].options[0].meaning += " Different use.",
    job => job.steps[0].options[0].available = false,
    job => job.steps[0].options[0].review = "pending",
    job => job.steps[0].options[0].warning = "New diagnostic",
  ]) {
    const job = prepare("desktop", ["bpm.table", "bpm.metric"]);
    edit(job);
    assert.strictEqual(compactBrief(job), job);
  }
});
