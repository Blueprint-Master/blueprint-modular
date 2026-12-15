import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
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
    for (const [field, suffix] of [["image", "view"], ["icon", "icon"]]) {
      if (p[field]) {
        assert.equal(p[field], "/product-previews/" + s.id + "-" + suffix + ".webp");
        assert.match(p[field + "Version"], /^\d+(?:\.\d+)+(?:-[a-zA-Z0-9.-]+)?$/);
        assert.ok(existsSync(new URL("../../public" + p[field], import.meta.url)), s.id + " " + field);
      } else {
        assert.equal(p[field + "Version"], null);
      }
    }
    if (p.image && p.icon) assert.equal(p.imageVersion, p.iconVersion);
    assert.equal(s.plan.title, s.fr);
    assert.deepEqual(exercise(s).plan, s.plan);
    assert.match(exerciseId(s), /^exercise-\d{2}$/);
    assert.equal(exercise(s).name, s.fr);
    assert.notEqual(s.name, s.plan.title);
    for (const { name } of showcases) assert.ok(!JSON.stringify(s.plan).includes(name), name);
  }
  assert.equal(Object.values(applications).filter(p => p.image).length, 6);
  assert.equal(Object.values(applications).filter(p => p.icon).length, 33);
  assert.doesNotMatch(JSON.stringify(applications), /drive\.google|github\.com|chatgpt\.com|\.(apk|zip|aab)\b/i);
  assert.doesNotMatch(JSON.stringify(showcases.map(exercise)), /https?:|product-previews|data:image|\.apk\b|\.zip\b/i);
});

test("Export is allowlisted even when a product gains extra fields", () => {
  const s = showcases[0];
  const sample = { ...s, name: "Restricted", source: "private",
    plan: { ...s.plan, image: "art", title: "Restricted" } };
  assert.deepEqual(exercise(sample), exercise(s));
});

test("Public assets match the gallery; obsolete unreferenced images are absent", () => {
  const folder = new URL("../../public/product-previews/", import.meta.url);
  const files = readdirSync(folder).filter(n => n.endsWith(".webp")).sort();
  const referenced = Object.values(applications).flatMap(p =>
    [p.icon, p.image].filter(Boolean).map(path => path.split("/").at(-1))).sort();
  assert.deepEqual(files, referenced);
  for (const path of files) {
    const bytes = readFileSync(new URL(path, folder));
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
  assert.ok(existsSync(new URL("RIGHTS.md", folder)));
});
