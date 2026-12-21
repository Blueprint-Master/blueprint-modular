import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { bpm } from "@blueprint-modular/core/essentials";
import { check } from "../src/bridge.js";
import { compose, info, plan } from "../src/planner.js";

const frozen = JSON.parse(readFileSync(new URL("./fixtures/local-plc-65.json", import.meta.url), "utf8"));
const fields = {
  title: "Configuration de la presse",
  body: "modbus-tcp",
  lines: "endpoint | 192.168.1.10:502\ntopic | line1/pressures/*\ntopic | line1/temperature",
};

for (const target of frozen.criteria.targets) {
  test(target + " · plcConnector conserve le composant Core et le plan", () => {
    assert.equal(typeof bpm.plcConnector, "function");
    const link = info("bpm.plcConnector").studio;
    assert.ok(link.insertable && !link.sampleOnly);
    assert.equal(link.operationalContract, "local-plc-configuration-v1");
    assert.deepEqual(Object.keys(link.fields), Object.keys(fields));
    const request = { target, title: "Configuration automate", components: [{ name: "bpm.plcConnector", fields }] };
    assert.ok(check(request).valid);
    const block = compose(request).pages[0].blocks.at(-1);
    assert.equal(block.type, "ui_plcConnector");
    for (const [key, value] of Object.entries(fields)) assert.equal(block[key], value);
  });
}

test("plcConnector refuse les configurations invalides et capacités de transport", () => {
  const request = data => ({ target: "app", title: "Configuration automate", components: [{ name: "bpm.plcConnector", fields: data }] });
  for (const data of [
    { ...fields, body: "serial" },
    { ...fields, lines: "endpoint | \ntopic | a" },
    { ...fields, lines: "endpoint | https://example.invalid/plc\ntopic | a" },
    { ...fields, lines: "" },
    { ...fields, lines: "a\na" },
    { ...fields, connect: "true" },
    { ...fields, onTest: "remote" },
    { ...fields, write: "register" },
  ]) assert.throws(() => check(request(data)));
});

test("le rendu Core reste une configuration non vérifiée sans faux succès", () => {
  const html = renderToStaticMarkup(bpm.plcConnector({
    title: fields.title,
    initialProtocol: fields.body,
    initialEndpoint: "192.168.1.10:502",
    initialTopics: ["line1/pressures/*", "line1/temperature"],
    configurationOnly: true,
  }));
  assert.match(html, /Configuration non vérifiée/);
  assert.doesNotMatch(html, />Connecté</);
  assert.doesNotMatch(html, />Connecter<|>Tester</);
});

test("le protocole gelé conserve sélections, refus et contre-exemple", () => {
  let falsePositives = 0;
  for (const row of frozen.plannerCases) {
    const result = plan([row.query], "app");
    assert.equal(result.steps[0].action, row.candidate.action, row.id);
    assert.equal(result.steps[0].candidates[0]?.name ?? null, row.candidate.top, row.id);
    if (row.candidate.action === "unmatched" && result.components) falsePositives += 1;
  }
  assert.equal(falsePositives, frozen.criteria.unsafeFalsePositives);
});
