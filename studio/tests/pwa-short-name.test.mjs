import test from "node:test";
import assert from "node:assert/strict";
import { sample } from "../src/engine.js";
import { produce } from "../src/pack.js";

const prefix = "Visite Nord";
const fixtures = [
  ["ASCII inchangé", "Visite locale", "Visite local"],
  ["Nom court", "Équipe", "Équipe"],
  ["Emoji simple", prefix + "🌍 · atelier", prefix + "🌍"],
  ["Drapeau", prefix + "🇫🇷 · atelier", prefix + "🇫🇷"],
  ["Emoji lié", prefix + "👩🏽‍🔧 · atelier", prefix + "👩🏽‍🔧"],
  ["Accent décomposé", prefix + "e\u0301cole", prefix + "e\u0301"],
  ["Variation de présentation", prefix + "✈️ · atelier", prefix + "✈️"],
  ["Japonais", "星空を見ながら歩く夜の観察会", "星空を見ながら歩く夜の観"],
  ["Titre seulement en emoji", "👩🏽‍🔧", "👩🏽‍🔧"],
];

const assets = { css: "", js: "", icons: {192: "AA==", 512: "AQ=="} };

for (const target of ["app", "desktop"]) {
  const product = sample(target);
  for (const [label, name, expected] of fixtures) {
    test(target + " · " + label, () => {
      const files = produce({ ...product, name }, target, assets);
      const manifest = JSON.parse(files["app.webmanifest"]);
      assert.equal(manifest.name, name);
      assert.equal(manifest.short_name, expected);
      assert.equal(manifest.short_name.isWellFormed(), true);
      assert.equal(manifest.display, "standalone");
      assert.equal(manifest.start_url, "./");
    });
  }
}

test("app · conserve le libellé complet sans segmenter", () => {
  const descriptor = Object.getOwnPropertyDescriptor(Intl, "Segmenter");
  const name = prefix + "👩🏽‍🔧 · atelier";
  try {
    Reflect.deleteProperty(Intl, "Segmenter");
    const manifest = JSON.parse(produce({ ...sample("app"), name }, "app", assets)["app.webmanifest"]);
    assert.equal(manifest.short_name, name);
  } finally {
    if (descriptor) Object.defineProperty(Intl, "Segmenter", descriptor);
  }
});
