import test from "node:test";
import assert from "node:assert/strict";
import { sample } from "../src/engine.js";
import { produce } from "../src/pack.js";
import { assets } from "../scripts/assets.mjs";

const data = assets();
for (const target of ["app", "desktop"]) {
  const product = sample(target);
  const worker = (name, icons = data.icons) =>
    produce({ ...product, name }, target, { ...data, icons })["sw.js"];

  test(target + " · version stable à contenu identique", () => {
    assert.equal(worker("Nord"), worker("Nord"));
  });
  for (const [left, right] of [["Aa", "BB"], ["🌍", "🌎"]]) {
    test(target + " · changement de titre " + left + " / " + right, () => {
      assert.notEqual(worker("Nord " + left), worker("Nord " + right));
    });
  }
  for (const size of [192, 512]) {
    test(target + " · changement de l’icône " + size, () => {
      const icons = { ...data.icons, [size]: data.icons[size === 192 ? 512 : 192] };
      assert.notEqual(worker("Nord"), worker("Nord", icons));
    });
  }
}
