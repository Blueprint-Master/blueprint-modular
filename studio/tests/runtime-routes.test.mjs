import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { bpm as full } from "@blueprint-modular/core";
import { bpm as artifact } from "@blueprint-modular/core/artifact";
import { bpm as essentials } from "@blueprint-modular/core/essentials";
import { bpm as portable } from "@blueprint-modular/core/portable";
import { catalogue } from "../src/bridge.js";
import { core } from "../src/engine.js";
import { compose, info } from "../src/planner.js";

const protocol = JSON.parse(readFileSync(
  new URL("../../tests/fixtures/studio-runtime-routes-69.json", import.meta.url),
));
const routes = { artifact, essentials, portable };
const sorted = values => [...values].sort();

function assertPartition(partition) {
  const all = Object.values(partition).flat();
  assert.equal(all.length, protocol.expected.total);
  assert.equal(new Set(all).size, protocol.expected.total);
  assert.deepEqual(sorted(all), sorted(Object.keys(full)));
}

test("les 188 références ont une seule route React publique", () => {
  const partition = Object.fromEntries(
    Object.entries(routes).map(([mode, bpm]) => [mode, Object.keys(bpm)]),
  );
  assertPartition(partition);
  assert.deepEqual(
    Object.fromEntries(Object.entries(partition).map(([mode, names]) => [mode, names.length])),
    protocol.expected.routes,
  );
  assert.deepEqual(sorted(partition.artifact), protocol.expected.artifact);
  assert.deepEqual(sorted(partition.portable), protocol.expected.portable);

  for (const name of Object.keys(full)) {
    const binding = info(`bpm.${name}`).studio;
    assert.equal(binding.insertable, true, name);
    assert.equal(binding.entry, `@blueprint-modular/core/${binding.mode}`, name);
    assert.equal(typeof routes[binding.mode]?.[name], "function", name);
    assert.equal(typeof full[name], "function", name);
  }
});

test("le catalogue embarqué expose la même route sans liaison inventée", () => {
  const result = catalogue();
  assert.deepEqual(sorted(result.targets), protocol.expected.targets);
  assert.equal(result.components.length, protocol.expected.total);
  assert.equal(new Set(result.components.map(item => item.name)).size, protocol.expected.total);
  const counts = {};
  for (const item of result.components) {
    const binding = info(item.name).studio;
    assert.equal(item.insertable, true, item.name);
    assert.equal(item.mode, binding.mode, item.name);
    assert.equal(item.type, binding.type, item.name);
    assert.equal(item.entry, binding.entry, item.name);
    counts[item.mode] = (counts[item.mode] || 0) + 1;
  }
  assert.deepEqual(counts, protocol.expected.routes);
});

test("les quatre supports composent les 188 références par leur type réel", () => {
  const names = Object.keys(full);
  for (const target of protocol.expected.targets)
    for (let start = 0; start < names.length; start += 50) {
      const batch = names.slice(start, start + 50);
      const product = compose({
        target,
        title: "Parité des routes",
        components: batch.map(name => ({ name: `bpm.${name}` })),
      });
      assert.deepEqual(
        product.pages[0].blocks.slice(2).map(block => core[block.type]),
        batch,
        `${target}:${start}`,
      );
    }
});

test("le garde échoue sur une omission ou une double route", () => {
  const valid = Object.fromEntries(
    Object.entries(routes).map(([mode, bpm]) => [mode, Object.keys(bpm)]),
  );
  assert.throws(() => assertPartition({ ...valid, essentials: valid.essentials.slice(1) }));
  assert.throws(() => assertPartition({
    ...valid,
    portable: [...valid.portable, valid.artifact[0]],
  }));
});
