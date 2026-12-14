import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { compileIdentity } from "@blueprint-modular/core/foundations";
import {
  families,
  auditProduct,
  sample,
  applyStyle,
  identity,
  swap,
  mode,
  preset,
  palettes,
  validate,
} from "../src/engine.js";
import { designFiles, produce } from "../src/pack.js";
import reference from "../src/reference.js";
import { assets } from "../scripts/assets.mjs";
const runtime = assets();
test("paquet verrouillé, registre public, conseils et exemples", () => {
  const lock = JSON.parse(readFileSync("package-lock.json"));
  const tar = readFileSync("vendor/core.tgz");
  assert.equal(
    "sha512-" + createHash("sha512").update(tar).digest("base64"),
    lock.packages["node_modules/@blueprint-modular/core"].integrity,
  );
  assert.ok(reference.every((r) => r.slice(0, 5).every(Boolean)));
  assert.equal(reference.filter((r) => r[5] === "needs-curation").length, 10);
});
for (const target of ["app", "site", "desktop", "extension"])
  test(target + " · les deux modes traversent le paquet et le ZIP", () => {
    const numerals = families.includes("Cadran") ? "Cadran" : "Georgia";
    const p = { ...sample(target), numbers: numerals, reduce: true, hit: 52 };
    const before = JSON.stringify(p);
    const dark = { ...p, ...preset(p, palettes.Obsidienne) };
    const day = { ...dark, ...swap(dark) };
    const result = compileIdentity(identity(day));
    assert.equal(result.identity.platform, target);
    assert.equal(result.identity.fonts.numbers, numerals);
    assert.equal(result.identity.dark.accent, palettes.Obsidienne[0]);
    assert.deepEqual(identity(dark), identity(day));
    const files = produce({ ...day, follow: true }, target, runtime);
    assert.deepEqual(JSON.parse(files["identity.json"]), result.identity);
    assert.ok(files["foundations.css"].endsWith(result.css));
    assert.equal(
      files["res/values-night/bpm.xml"],
      result.android["values-night/bpm.xml"],
    );
    assert.match(files["res/values/bpm.xml"], /52dp/);
    assert.ok(!files["index.html"].split("<head>")[0].includes("data-theme="));
    assert.ok(produce(dark, "html", runtime).includes('data-theme="dark"'));
    assert.equal(JSON.stringify(p), before);
    assert.deepEqual(applyStyle(sample("site"), day).alternate, day.alternate);
  });
test("identité reçue illisible, y compris dans le thème inactif", () => {
  const p = {
    ...sample(),
    alternate: ["#222222", "#222222", "#ffffff", "#444444"],
  };
  assert.equal(mode(p), "light");
  assert.ok(auditProduct(p).some((x) => x.msg.includes("Autre thème")));
  assert.throws(() => designFiles(p));
  assert.throws(() => produce(p, "site", runtime));
  for (const change of [
    { alternate: [1] },
    { hit: 0 },
    { mode: "bad" },
    { follow: 2 },
    { numbers: "bad" },
    { reduce: "yes" },
  ])
    assert.throws(() => validate({ ...p, ...change }));
});
