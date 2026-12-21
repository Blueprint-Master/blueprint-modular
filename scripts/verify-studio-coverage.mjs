#!/usr/bin/env node

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bpm as full } from "@blueprint-modular/core";
import { bpm as artifact } from "@blueprint-modular/core/artifact";
import { bpm as essentials } from "@blueprint-modular/core/essentials";
import { bpm as portable } from "@blueprint-modular/core/portable";
import { catalogue } from "../studio/src/bridge.js";

const EXPECTED = Object.freeze({
  total: 188,
  targets: ["app", "desktop", "extension", "site"],
  routes: { essentials: 167, portable: 16, artifact: 5 },
});

const routes = { essentials, portable, artifact };
const sorted = (values) => [...values].sort();

export function verifyCoverage(manifest, routeExports = routes) {
  assert.deepEqual(sorted(manifest.targets), EXPECTED.targets);
  assert.equal(manifest.components.length, EXPECTED.total);
  assert.equal(new Set(manifest.components.map((item) => item.name)).size, EXPECTED.total);

  const counts = { essentials: 0, portable: 0, artifact: 0 };
  for (const item of manifest.components) {
    assert.equal(item.insertable, true, `${item.name} is not insertable`);
    assert.ok(Object.hasOwn(counts, item.mode), `${item.name} has an unknown route`);
    assert.equal(item.entry, `@blueprint-modular/core/${item.mode}`, item.name);
    const key = item.name.replace(/^bpm\./, "");
    assert.equal(typeof routeExports[item.mode]?.[key], "function", item.name);
    assert.equal(typeof full[key], "function", item.name);
    counts[item.mode] += 1;
  }
  assert.deepEqual(counts, EXPECTED.routes);
  return counts;
}

function expectRejected(manifest, mutate) {
  const candidate = structuredClone(manifest);
  mutate(candidate);
  assert.throws(() => verifyCoverage(candidate));
}

const manifest = catalogue();
const counts = verifyCoverage(manifest);

// Prove that the guard rejects the regressions it is meant to prevent.
expectRejected(manifest, (data) => data.components.pop());
expectRejected(manifest, (data) => { data.components[0].insertable = false; });
expectRejected(manifest, (data) => { data.components[0].name = data.components[1].name; });
expectRejected(manifest, (data) => { data.components[0].entry = "@blueprint-modular/core"; });
expectRejected(manifest, (data) => { data.components[0].mode = "portable"; });
expectRejected(manifest, (data) => { data.targets.pop(); });

const marker = `Couverture exécutable : ${EXPECTED.total}/${EXPECTED.total} · `
  + `${counts.essentials} Essentials · ${counts.portable} Portable · ${counts.artifact} Artifact.`;
for (const path of [
  new URL("../studio/README.md", import.meta.url),
  new URL("../studio/GUIDE-IA.md", import.meta.url),
  new URL("../docs/studio-integration.md", import.meta.url),
]) {
  assert.ok(readFileSync(path, "utf8").includes(marker), `${path.pathname} is stale`);
}

console.log(JSON.stringify({
  total: manifest.components.length,
  insertable: manifest.components.filter((item) => item.insertable).length,
  targets: manifest.targets,
  routes: counts,
  rejectedRegressions: 6,
}));
