import { test } from "node:test";
import assert from "node:assert/strict";
import { applications } from "../src/applications.js";
import { showcases, exercise, exerciseId } from "../src/showcases.js";

test("Each public product has its own description and neutral exercise", () => {
  assert.equal(showcases.length, 35);
  assert.equal(new Set(showcases.map(exerciseId)).size, 35);
  assert.deepEqual(Object.keys(applications).sort(), showcases.map(x => x.id).sort());
  for (const s of showcases) {
    const p = applications[s.id];
    assert.ok(p.summary && p.description && p.fr && p.en);
    if (p.url) assert.equal(new URL(p.url).protocol, "https:");
    if (p.image) assert.equal(p.image, "/product-previews/" + s.id + "-view.webp");
    if (p.icon) assert.equal(p.icon, "/product-previews/" + s.id + "-icon.webp");
    assert.equal(s.plan.title, s.fr);
    assert.deepEqual(exercise(s).plan, s.plan);
    assert.match(exerciseId(s), /^exercise-\d{2}$/);
    assert.equal(exercise(s).name, s.fr);
    assert.notEqual(s.name, s.plan.title);
    for (const { name } of showcases) assert.ok(!JSON.stringify(s.plan).includes(name), name);
  }
  assert.equal(Object.values(applications).filter(p => p.image).length, 12);
  assert.equal(Object.values(applications).filter(p => p.icon).length, 29);
  assert.doesNotMatch(JSON.stringify(applications), /drive\.google|github\.com|chatgpt\.com|\.(apk|zip|aab)\b/i);
  assert.doesNotMatch(JSON.stringify(showcases.map(exercise)), /https?:|product-previews|data:image|\.apk\b|\.zip\b/i);
});

test("Export is allowlisted even when a product gains extra fields", () => {
  const s = showcases[0];
  const sample = { ...s, name: "Restricted", source: "private",
    plan: { ...s.plan, image: "art", title: "Restricted" } };
  assert.deepEqual(exercise(sample), exercise(s));
});
