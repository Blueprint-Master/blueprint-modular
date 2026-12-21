import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-gps-66.json", import.meta.url), "utf8"));
const fields = {
  title: "Position fournie du point de contrôle",
  body: "Relevé saisi dans le projet · non vérifié",
  value: "18",
  lines: "48.8566 | 2.3522",
};

for (const target of frozen.criteria.targets) {
  test(target + " · gps conserve le composant Core et le plan", () => {
    assert.equal(typeof bpm.gps, "function");
    const link = info("bpm.gps").studio;
    assert.ok(link.insertable && !link.sampleOnly);
    assert.equal(link.operationalContract, "local-supplied-gps-v1");
    assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
    const request = { target, title: "Position fournie", components: [{ name: "bpm.gps", fields }] };
    assert.ok(check(request).valid);
    const block = compose(request).pages[0].blocks.at(-1);
    assert.equal(block.type, "ui_gps");
    for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
  });
}

test("gps refuse les coordonnées, précisions et effets hors contrat", () => {
  const request = data => ({ target: "app", title: "Position fournie", components: [{ name: "bpm.gps", fields: data }] });
  for (const data of [
    { ...fields, title: "" },
    { ...fields, body: "" },
    { ...fields, value: "-1" },
    { ...fields, value: "inconnue" },
    { ...fields, lines: "91 | 2.3522" },
    { ...fields, lines: "48.8566 | 181" },
    { ...fields, lines: "48.8566 | 2.3522\n48.8 | 2.3" },
    { ...fields, allowGeolocation: "true" },
    { ...fields, showMap: "true" },
  ]) assert.throws(() => check(request(data)));
});

test("le rendu Core signale une position fournie sans permission ni bouton", () => {
  const html = renderToStaticMarkup(bpm.gps({
    label: fields.title,
    showMap: false,
    allowGeolocation: false,
    providedLocation: { lat: 48.8566, lng: 2.3522, accuracy: 18 },
  }));
  assert.match(html, /Position fournie · non vérifiée/);
  assert.match(html, /48\.856600, 2\.352200/);
  assert.doesNotMatch(html, /<button/);
  assert.doesNotMatch(html, /Localiser|Ma position|OpenStreetMap/);
});

test("le protocole gelé conserve sélections, refus et contre-exemples", () => {
  let falsePositives = 0;
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
    if (row.candidate.action === "unmatched" && result.components) falsePositives += 1;
  }
  assert.equal(falsePositives, frozen.criteria.unsafeFalsePositives);
});
