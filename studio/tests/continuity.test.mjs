import { test } from "node:test";
import assert from "node:assert/strict";
import { rememberPage, resumePage, screenLabels } from "../src/continuity.js";

const project = {
  id: "p1",
  pages: [{ id: "a", name: "Accueil" }, { id: "b", name: "Détails" }],
};

test("resume by stable id without changing the project's home screen or export", () => {
  const original = JSON.stringify(project);
  let raw;
  rememberPage(project.id, "b", value => { raw = value; });
  assert.deepEqual(JSON.parse(raw), { project: "p1", page: "b" });
  assert.equal(resumePage(project, () => raw), "b");
  assert.equal(JSON.stringify(project), original);
});

test("ignore an unrelated project, a deleted page or a damaged preference", () => {
  for (const raw of [
    null, "{", "null", "[]",
    JSON.stringify({ project: "p2", page: "b" }),
    JSON.stringify({ project: "p1", page: "deleted" }),
    JSON.stringify({ project: "p1", page: ["b"] }),
  ]) {
    assert.equal(resumePage(project, () => raw), "a");
  }
});

test("blocked storage does not prevent opening a project or changing screens", () => {
  function blocked() { throw Error("Storage denied"); }
  assert.equal(resumePage(project, blocked), "a");
  assert.doesNotThrow(() => rememberPage(project.id, "b", blocked));
});

test("native picker keeps names concise and distinguishes duplicates and empty names", () => {
  assert.deepEqual(screenLabels(project.pages), ["Accueil", "Détails"]);
  const ambiguous = ["Écran 2", " ", " Détails", "Détails"].map(name => ({ name }));
  assert.deepEqual(screenLabels(ambiguous), [
    "1 · Écran 2", "2 · Écran 2", "3 · Détails", "4 · Détails",
  ]);
});
