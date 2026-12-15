import { block } from "../src/engine.js";
import { assets } from "./assets.mjs";
import { produce } from "../src/pack.js";
import { catalogue, check } from "../src/bridge.js";
import { compose } from "../src/planner.js";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import assert from "node:assert/strict";

const root = resolve(process.argv[2]);
mkdirSync(root);
const a = assets();
const data = catalogue();
const all = data.components.filter((x) => x.insertable);
assert.deepEqual(data.targets.slice().sort(), ["app", "desktop", "extension", "site"]);
assert.ok(all.length >= 100);
const matrix = [];
for (const target of data.targets) {
  for (let offset = 0; offset < all.length; offset += 15) {
    const components = all.slice(offset, offset + 15).map(({ name }) => ({ name }));
    const plan = { target, title: "Épreuve " + (offset / 15 + 1), components };
    assert.ok(check(plan).valid);
    const product = compose(plan);
    const types = product.pages[0].blocks.slice(2).map((b) => b.type);
    assert.equal(types.length, components.length);
    for (const [key, value] of Object.entries(produce(product, target, a))) {
      const file = join(root, target, String(offset), key);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, value);
    }
    matrix.push({ target, offset, names: components.map((d) => d.name), types });
  }
}
writeFileSync(join(root, "index.json"), JSON.stringify(matrix, null, 2));
const prefs = compose({target: "site", title: "Affichage", components: [{name:"bpm.metric"}]});
prefs.pages[0].blocks.push(block("settings"));
writeFileSync(join(root, "prefs.html"), produce(prefs, "html", a));
