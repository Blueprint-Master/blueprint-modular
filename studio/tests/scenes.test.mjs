import test from "node:test";
import assert from "node:assert/strict";
import { auditProduct, palettes, preset, rows, sample, validate } from "../src/engine.js";
import { choices, configureSample } from "../src/scenes.js";

const block = (p, type) => p.pages.flatMap(page => page.blocks).find(b => b.type === type);

test("the public preview and Studio copy agree, including links that omit the default choice", () => {
  for (const en of [false, true]) {
    for (const target of ["site", "app", "desktop", "extension"]) {
      const original = sample(target, en);
      const before = structuredClone(original);
      const options = choices(target, en);
      // The preview receives a second configuration when its parent is ready.
      const preview = configureSample(original);
      for (const [i, { key }] of options.entries()) {
        const rendered = configureSample(preview, key);
        const copy = configureSample(sample(target, en), i ? key : null);
        assert.notEqual(copy.id, original.id);
        assert.deepEqual(copy.pages, rendered.pages);
        Object.assign(copy, preset(copy, palettes.Obsidienne));
        const restored = validate(JSON.parse(JSON.stringify(copy)));
        assert.deepEqual(restored.pages, rendered.pages);
        assert.deepEqual(restored.colors, palettes.Obsidienne);
        assert.deepEqual(auditProduct(restored), []);
      }
      for (const unknown of ["constructor", "__proto__", "unlisted"]) {
        assert.deepEqual(configureSample(original, unknown), preview);
      }
      assert.deepEqual(original, before);
    }
  }
});

test("city choices keep the cover and dial on the same IANA zone without changing navigation", () => {
  const zones = { tokyo: "Asia/Tokyo", paris: "Europe/Paris", "new-york": "America/New_York" };
  for (const target of ["site", "app"]) {
    const original = sample(target);
    const cities = choices(target, false);
    assert.deepEqual(cities.map(city => city.key), Object.keys(zones));
    for (const { key, label } of cities) {
      const p = configureSample(original, key);
      const dial = block(p, "dial");
      assert.equal(dial.title, label);
      assert.equal(dial.zone, zones[key]);
      assert.deepEqual(block(p, "clocks"), block(original, "clocks"));
      if (target === "site") {
        const hero = block(p, "hero");
        assert.equal(hero.zone, dial.zone);
        assert.ok(p.pages.find(page => page.id === hero.to).blocks.includes(dial));
      }
    }
  }
});

test("Wednesday shutdown removes 52 kg and preserves a real zero in the chart and daily records", () => {
  for (const en of [false, true]) {
    const original = sample("desktop", en);
    for (const [variant, wednesday, total, shortfall] of [["week", 52, 296, 4], ["stop", 0, 244, 56]]) {
      const p = configureSample(original, variant);
      const chart = block(p, "lineChart");
      const points = rows(chart.lines);
      assert.equal(chart.unit, "kg");
      assert.deepEqual(points.map(([day]) => day), en
        ? ["Mon", "Tue", "Wed", "Thu", "Fri"] : ["Lun", "Mar", "Mer", "Jeu", "Ven"]);
      assert.deepEqual(points.map(([, n]) => Number(n)), [43, 56, wednesday, 69, 76]);
      assert.deepEqual(rows(block(p, "table").lines).slice(1), points);
      const metrics = rows(block(p, "metrics").lines);
      assert.deepEqual(metrics.map(([, n, unit]) => [Number(n), unit]),
        [[total, "kg"], [300, "kg"], [shortfall, "kg"]]);
      assert.equal(points.reduce((sum, [, n]) => sum + Number(n), 0), total);
    }
  }
});

test("choosing Tasks changes the opening screen and keeps the notebook and About page intact", () => {
  for (const en of [false, true]) {
    const original = sample("extension", en);
    const [notes, tasks, about] = original.pages;
    assert.deepEqual(configureSample(original, "tasks").pages, [tasks, notes, about]);
    assert.deepEqual(configureSample(original, "notes").pages, [notes, tasks, about]);
  }
});
