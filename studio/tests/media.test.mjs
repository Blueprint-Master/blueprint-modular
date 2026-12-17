import test from "node:test";
import assert from "node:assert/strict";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info } from "../src/planner.js";
import { brief } from "../src/assistant.js";
import { localMedia } from "../src/localMedia.js";
import { tone, film } from "../src/mediaSamples.js";

for (const [kind, media, other] of [["audio", tone, film], ["video", film, tone]]) {
  const name = "bpm." + kind;
  test(name + " is a real Core player, without sample bytes in instructions", () => {
    assert.equal(typeof bpm[kind], "function");
    assert.equal(info(name).studio.sampleOnly, false);
    assert.ok(!JSON.stringify(brief("app")).includes(media));
    assert.equal(localMedia("ui_" + kind, media), true);
  });
  for (const target of ["site", "app", "desktop", "extension"]) {
    const plan = fields => ({ target, title: "Test", components: [{name, fields}] });
    test(target + " preserves " + kind + " and description", () => {
      const fields = { media, title: "Lecture", alt: "Description" };
      assert.ok(check(plan(fields)).valid);
      const item = compose(plan(fields)).pages[0].blocks.at(-1);
      assert.equal(item.type, "ui_" + kind);
      for (const key of Object.keys(fields)) assert.equal(item[key], fields[key]);
    });
    test(target + " rejects indirect, corrupted or undescribed " + kind, () => {
      for (const fields of [
        {media}, {media, alt:"  "}, {media:other, alt:"A"}, {media:"", alt:"A"},
        {media:"https://example.invalid/", alt:"A"}, {media:media.slice(0,40), alt:"A"},
        {media:media+"!", alt:"A"}, {src:media}, {autoplay:"true"},
      ]) assert.throws(() => check(plan(fields)));
    });
  }
}
