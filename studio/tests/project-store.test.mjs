import { test } from "node:test";
import assert from "node:assert/strict";
import { restoreProjects, persistProjects, mergeProjectBackup, recoverProjects } from "../src/projectStore.js";

const one = { id: "p1", name: "One" };
const two = { id: "p2", name: "Two" };
const sample = () => ({ id: "sample", name: "Example" });
const validate = (p) => {
  if (!p || typeof p.id !== "string" || typeof p.name !== "string")
    throw Error("invalid");
  return p;
};
const encode = JSON.stringify;
const backing = (value) => {
  let raw = value, writes = 0;
  return {
    read: () => raw,
    write: (v) => { writes++; raw = v; },
    count: () => writes,
  };
};

test("only an absent key initializes a new collection", () => {
  const b = backing(null);
  const result = restoreProjects(b.read, validate, sample);
  assert.deepEqual(result, {projects: [sample()], snapshot: null, issue: null});
  const saved = persistProjects(b.read, b.write, result.snapshot, result.projects, encode);
  assert.equal(saved.status, "saved");
  assert.equal(b.read(), encode([sample()]));
});

test("valid collection round trips and unchanged snapshots need no write", () => {
  const b = backing(encode([one, two]));
  const result = restoreProjects(b.read, validate, sample);
  assert.equal(result.issue, null);
  const unchanged = persistProjects(b.read, b.write, result.snapshot, result.projects, encode);
  assert.equal(unchanged.status, "saved");
  assert.equal(b.count(), 0);
  const changed = persistProjects(b.read, b.write, unchanged.snapshot, [two, one], encode);
  assert.equal(changed.status, "saved");
  assert.deepEqual(restoreProjects(b.read, validate, sample).projects, [two, one]);
});

for (const raw of ["{oops", "{}", "[]", "null", encode([{}])]) {
  test("invalid raw is retained: " + raw, () => {
    const b = backing(raw);
    const result = restoreProjects(b.read, validate, sample);
    assert.equal(result.issue, "invalid");
    assert.equal(result.snapshot, raw);
    assert.deepEqual(result.projects, [sample()]);
    assert.equal(b.count(), 0);
    assert.equal(b.read(), raw);
  });
}

test("recover valid siblings without rewriting corrupt collection", () => {
  const raw = encode([one, {}, two, one]);
  const b = backing(raw);
  const result = restoreProjects(b.read, validate, sample);
  assert.equal(result.issue, "invalid");
  assert.deepEqual(result.projects, [one, two]);
  assert.equal(result.snapshot, raw);
  const attempted = persistProjects(b.read, b.write, result.snapshot, [two], encode, result.issue);
  assert.equal(attempted.status, "invalid");
  assert.equal(b.read(), raw);
  assert.equal(b.count(), 0);
});

test("security error is not an absent key", () => {
  const fail = () => { throw Error("SecurityError"); };
  const result = restoreProjects(fail, validate, sample);
  assert.equal(result.issue, "unavailable");
  assert.equal(result.snapshot, undefined);
  assert.deepEqual(result.projects, [sample()]);
  let writes = 0;
  const changed = persistProjects(fail, () => writes++, undefined, result.projects, encode);
  assert.equal(changed.status, "unavailable");
  assert.equal(writes, 0);
});

test("quota failure retains the original snapshot; retry preserves edits", () => {
  const b = backing(encode([one]));
  const result = restoreProjects(b.read, validate, sample);
  const fail = () => { throw Error("QuotaExceededError"); };
  const changed = persistProjects(b.read, fail, result.snapshot, [two, one], encode);
  assert.equal(changed.status, "unavailable");
  assert.equal(changed.snapshot, encode([one]));
  assert.equal(b.read(), encode([one]));
  assert.equal(persistProjects(b.read, b.write, changed.snapshot, [two, one], encode).status, "saved");
});

test("a sequential stale tab must not overwrite newer storage", () => {
  const b = backing(encode([one]));
  const a = restoreProjects(b.read, validate, sample);
  const stale = restoreProjects(b.read, validate, sample);
  assert.equal(persistProjects(b.read, b.write, a.snapshot, [two], encode).status, "saved");
  const conflict = persistProjects(b.read, b.write, stale.snapshot, [one, two], encode);
  assert.equal(conflict.status, "conflict");
  assert.equal(b.count(), 1);
  assert.equal(b.read(), encode([two]));
});

test("backup import makes copies, preserves current projects and accepts all valid siblings", () => {
  const existing = [one];
  let i = 0;
  const {copies, projects} = mergeProjectBackup(existing, [one, two, two], validate, () => "copy" + (++i));
  assert.deepEqual(copies.map((p) => p.id), ["copy1", "p2", "copy2"]);
  assert.deepEqual(projects.slice(3), existing);
  assert.deepEqual(existing, [one]);
});

test("invalid backup import is rejected before changing the current collection", () => {
  const existing = [one];
  assert.throws(() => mergeProjectBackup(existing, [two, {}], validate, () => "copy"), /invalid/);
  assert.throws(() => mergeProjectBackup(existing, [], validate, () => "copy"), /vide/);
  assert.deepEqual(existing, [one]);
});

test("explicit recovery preserves exact raw original before replacing storage", () => {
  const b = backing("{broken");
  const backups = [];
  const status = recoverProjects(b.read, (raw) => {
    assert.deepEqual(backups, ["{broken"]);
    b.write(raw);
  }, (raw) => backups.push(raw), "{broken", [one], encode);
  assert.equal(status.status, "saved");
  assert.equal(b.read(), encode([one]));
  assert.deepEqual(backups, ["{broken"]);
});

test("recovery backup failure or new value in another tab prevents replacement", () => {
  const b = backing("{broken");
  const fail = () => { throw Error("QuotaExceededError"); };
  const failed = recoverProjects(b.read, b.write, fail, "{broken", [one], encode);
  assert.equal(failed.status, "unavailable");
  assert.equal(b.read(), "{broken");
  assert.equal(b.count(), 0);
  const conflict = recoverProjects(b.read, b.write, () => b.write(encode([two])), "{broken", [one], encode);
  assert.equal(conflict.status, "conflict");
  assert.equal(b.read(), encode([two]));
  assert.equal(b.count(), 1);
});
