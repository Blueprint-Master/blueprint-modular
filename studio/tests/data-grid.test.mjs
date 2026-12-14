import { test } from "node:test";
import assert from "node:assert/strict";
import { kit, block, sample, validate } from "../src/engine.js";
import { blockIcons, screenIcon } from "../src/blockIcons.js";
import {
  commitGrid,
  draftOf,
  materialize,
  readCells,
  sources,
  supported,
} from "../src/dataGrid.js";
test("Every block has a distinct glyph and screens reflect the project", () => {
  assert.deepEqual(Object.keys(kit).sort(), Object.keys(blockIcons).sort());
  assert.equal(
    new Set(Object.values(blockIcons)).size,
    Object.keys(kit).length,
  );
  assert.equal(
    new Set(sample().pages.map((q, i) => screenIcon(q, !i))).size,
    3,
  );
});
for (const type of supported)
  test("Grid preserves all fields of " + type, () => {
    const item = block(type);
    assert.deepEqual(materialize(draftOf({ id: "test" }, item)), item);
  });
test("Import decimals and preserve negative numbers and zero", () => {
  const d = draftOf({ id: "demo" });
  d.cells = readCells("Mai\t0\r\nJuin\t-3,4\n");
  assert.equal(materialize(d).lines, "Mai | 0\nJuin | -3,4");
  assert.deepEqual(readCells("Mai;1\nJuin;2"), readCells("Mai|1\nJuin|2"));
});
test("Missing values, malformed rectangles and clipping are rejected", () => {
  for (const bad of [
    "a;2\nb",
    "a\t|\nb\t3",
    "x\t1\ny\t3\tz",
    "a;1\n".repeat(252),
  ])
    assert.throws(() => readCells(bad));
  for (const bad of ["NaN", "Infinity", "", "1|2"])
    assert.throws(() =>
      materialize({
        ...draftOf({ id: "a" }),
        cells: [
          ["Lun", bad],
          ["Mar", "2"],
        ],
      }),
    );
});
test("One addition before navigation and one change without a new id", () => {
  const p = sample("app"),
    d = draftOf(p.pages[0]),
    r = commitGrid(p, d, "new01");
  validate(r.project);
  assert.equal(r.project.pages[0].blocks.at(-2).id, "new01");
  assert.equal(r.project.pages[0].blocks.at(-1).type, "nav");
  const { page, b } = sources(r.project).find((o) => o.b.id === "new01");
  const change = { ...draftOf(page, b), title: "Test", type: "barChart" };
  const applied = commitGrid(r.project, change);
  validate(applied.project);
  assert.equal(
    sources(applied.project).find((o) => o.b.id === "new01").b.title,
    "Test",
  );
  assert.notEqual(b.title, "Test");
  assert.throws(() => commitGrid(p, change));
});
import { showcases } from "../src/showcases.js";
import { check } from "../src/bridge.js";
import { palettes, auditProduct } from "../src/engine.js";
import { compose } from "../src/planner.js";
test("One URL per example", () =>
  assert.equal(new Set(showcases.map((s) => s.id)).size, showcases.length));
for (const s of showcases)
  test("Case " + s.id, () => {
    const status = check(s.plan);
    assert.equal(status.valid, true);
    assert.ok(status.items.every((t) => !t.defaults.length));
    const p = compose(s.plan);
    p.colors = [...palettes[s.theme]];
    p.pages[0].name = p.pages[0].blocks[1].title = s.fr;
    assert.deepEqual(auditProduct(validate(p)), []);
  });
