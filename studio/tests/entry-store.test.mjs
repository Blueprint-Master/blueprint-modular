import test from "node:test";
import assert from "node:assert/strict";
import { readEntries, saveEntries } from "../src/entryStore.js";

function memory(raw) {
  const values = new Map([["slot", raw]]);
  return { get: key => values.get(key), put: (key, value) => values.set(key, value) };
}

test("missing is distinct from malformed storage and empty arrays", () => {
  const initial = [{ label: "Draft" }];
  for (const raw of [null, undefined]) {
    assert.equal(readEntries(memory(raw), "slot", "tasks", initial).value, initial);
  }
  assert.deepEqual(readEntries(memory("[]"), "slot", "tasks", initial).value, []);
  assert.equal(readEntries(memory(null), "prefs", "notes", []).issue, "invalid");
});

for (const [type, raw] of [
  ["notes", "{"], ["notes", "null"], ["notes", "{}"], ["form", "[null]"],
  ["notes", '[{"label":" "}]'], ["tasks", '[{"label":"A","done":1}]'],
  ["prefs", "[]"], ["prefs", '{"zoom":"false"}'],
  ["ledger", '[{"label":"A"}]'], ["ledger", '[{"label":"A","n":"42"}]'],
  ["ledger", '[{"label":"A","n":1e309}]'],
  ["ledger", '[{"label":"A","n":1e308},{"label":"B","n":1e308}]'],
]) {
  test(type + " preserves invalid storage " + raw, () => {
    const store = memory(raw);
    const state = readEntries(store, "slot", type, []);
    assert.equal(state.issue, "invalid");
    assert.equal(saveEntries(store, "slot", type, state, []), state);
    assert.equal(store.get("slot"), raw);
  });
}

test("sequential edits retain optional metadata and refuse a stale write", () => {
  const store = memory('[{"label":"A","n":0,"other":{"tags":[2]}}]');
  const start = readEntries(store, "slot", "tasks", []);
  const done = saveEntries(store, "slot", "tasks", start, [{ ...start.value[0], done: true }]);
  assert.equal(done.issue, undefined);
  assert.deepEqual(JSON.parse(store.get("slot"))[0].other, { tags: [2] });
  const next = saveEntries(store, "slot", "tasks", done, []);
  assert.equal(next.raw, "[]");
  assert.equal(saveEntries(store, "slot", "tasks", done, done.value).issue, "conflict");
  assert.equal(store.get("slot"), "[]");
});

test("read failures, write failures and silent storage failures are explicit", () => {
  const fail = () => { throw Error("unavailable"); };
  const state = readEntries(memory(null), "slot", "notes", []);
  assert.equal(readEntries({ get: fail }, "slot", "notes", []).issue, "read");
  for (const [put, issue] of [[fail, "write"], [() => {}, "conflict"]]) {
    const result = saveEntries({ get: () => null, put }, "slot", "notes", state, [{ label: "A" }]);
    assert.equal(result.issue, issue);
    assert.deepEqual(result.value, []);
  }
});

test("reject overflow before writing and allow a corrected amount", () => {
  const store = memory(null);
  const state = readEntries(store, "slot", "ledger", []);
  const rejected = saveEntries(store, "slot", "ledger", state, [{ label: "A", n: Infinity }]);
  assert.equal(rejected.issue, "input");
  assert.equal(store.get("slot"), null);
  const next = saveEntries(store, "slot", "ledger", rejected, [{ label: "A", n: -2.5 }]);
  assert.equal(next.issue, undefined);
  assert.equal(JSON.parse(store.get("slot"))[0].n, -2.5);
});

test("retries a rejected entry write after the store comes back", () => {
  const store = memory(null);
  const state = readEntries(store, "slot", "notes", []);
  const draft = [{ label: "Draft" }];
  const failed = saveEntries({ ...store, put: () => { throw Error("quota"); } }, "slot", "notes", state, draft);
  assert.equal(failed.issue, "write");
  assert.equal(store.get("slot"), null);
  const retried = saveEntries(store, "slot", "notes", failed, draft);
  assert.deepEqual(retried, { raw: JSON.stringify(draft), value: draft });
});

test("acknowledges a verified previous write without applying it again", () => {
  const store = memory(null);
  const state = readEntries(store, "slot", "notes", []);
  const draft = [{ label: "Draft" }];
  let readBack = false;
  let writes = 0;
  const unreliable = {
    get: key => {
      if (readBack) { readBack = false; throw Error("read-back unavailable"); }
      return store.get(key);
    },
    put: (key, value) => {
      writes++;
      store.put(key, value);
      readBack = true;
    },
  };
  const failed = saveEntries(unreliable, "slot", "notes", state, draft);
  assert.equal(failed.issue, "write");
  assert.deepEqual(JSON.parse(store.get("slot")), draft);
  const retried = saveEntries(unreliable, "slot", "notes", failed, draft);
  assert.deepEqual(retried, { raw: JSON.stringify(draft), value: draft });
  assert.equal(writes, 1);
});

test("a retry after a competing write preserves the competitor and the original snapshot", () => {
  const store = memory(null);
  const state = readEntries(store, "slot", "notes", []);
  const draft = [{ label: "Draft" }];
  const failed = saveEntries({ ...store, put: () => { throw Error("quota"); } }, "slot", "notes", state, draft);
  const external = '[{"label":"Another tab"}]';
  store.put("slot", external);
  const retried = saveEntries(store, "slot", "notes", failed, draft);
  assert.equal(retried.issue, "conflict");
  assert.equal(store.get("slot"), external);
});

test("a changed draft cannot acknowledge a different previous write", () => {
  const store = memory(null);
  const state = readEntries(store, "slot", "notes", []);
  const draft = [{ label: "First draft" }];
  const failed = saveEntries({
    ...store,
    put(key, value) { store.put(key, value); throw Error("unconfirmed"); },
  }, "slot", "notes", state, draft);
  const retried = saveEntries(store, "slot", "notes", failed, [{ label: "Edited draft" }]);
  assert.equal(retried.issue, "conflict");
  assert.equal(store.get("slot"), JSON.stringify(draft));
});
