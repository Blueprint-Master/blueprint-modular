import test from "node:test";
import assert from "node:assert/strict";
import { persistProjects } from "../src/projectStore.js";

for (const [result, status] of [["initial", "unavailable"], ["other", "conflict"]]) {
  test("verify storage after a write · " + status, () => {
    let value = "initial";
    const saved = persistProjects(() => value, () => { value = result; }, value, [{}], JSON.stringify);
    assert.deepEqual(saved, { status, snapshot: "initial" });
    assert.equal(value, result);
  });
}
