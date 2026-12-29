import { test, expect } from "vitest";
import { POST } from "../app/api/mcp/route";
import { MCP_TOOLS } from "../lib/mcp/tools";
import { catalogue, check, prepare } from "../studio/src/bridge.js";
import { TOTAL } from "../lib/mcp/registry";

async function request(method: string, params: object) {
  const response = await POST(
    new Request("http://localhost/api/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    }),
  );
  const body = await response.text();
  expect(response.status, body.slice(0, 250)).toBe(200);
  return JSON.parse(
    body.startsWith("event:") || body.startsWith("data:")
      ? body
          .split("\n")
          .find((x) => x.startsWith("data:"))
          .slice(5)
      : body,
  ).result;
}

const call = (name: string, args: object) =>
  request("tools/call", { name, arguments: args });

test("MCP · six outils publiés, contrats identiques au Studio", async () => {
  const result = await request("tools/list", {});
  expect(result.tools.map((t) => t.name)).toEqual(MCP_TOOLS.map((t) => t.name));
  expect(catalogue().components.length).toEqual(TOTAL);
});

for (const target of ["app", "site", "desktop", "extension"])
  test(target + " · aller-retour HTTP sans projet utilisateur", async () => {
    const intents = ["Heure mondiale", "bpm.lineChart", "bpm.timeInput"];
    const r = await call("prepare_screen", { intents, target });
    const plan = JSON.parse(r.content[0].text);
    expect(plan).toEqual(JSON.parse(JSON.stringify(prepare(target, intents))));
    expect(plan.controls.length).toBe(3);
    const result = await call("check_screen", { plan: plan.example });
    expect(JSON.parse(result.content[0].text).items[0].defaults).toContain(
      "lines",
    );
  });

test("MCP · les demandes non couvertes ou ambiguës empêchent la composition", async () => {
  const r = await call("prepare_screen", {
    target: "site",
    intents: ["carte", "télécharger les prévisions météo de Paris"],
  });
  const p = JSON.parse(r.content[0].text);
  expect(p.example).toBeNull();
  expect(p.steps.map((x) => x.action)).toEqual(["review", "unmatched"]);
});

test("MCP · renoncer à une capacité ne rend pas les autres disponibles", async () => {
  const r = await call("prepare_screen", {
    target: "desktop",
    intents: [
      "bpm.pdfViewer sans OCR ni téléchargement",
      "bpm.map sans tuiles mais afficher le trafic en direct",
      "bpm.chat sans modèle avec un conseiller humain",
    ],
  });
  const plan = JSON.parse(r.content[0].text);
  expect(plan.example).toBeNull();
  expect(plan.steps.map((s) => s.action)).toEqual(["ready", "integrate", "integrate"]);
  expect(plan.controls.map((c) => c.name)).toEqual(["bpm.pdfViewer"]);
});

test("MCP · aucune écriture ni exécution de champs libres", async () => {
  for (const item of [
    { name: "bpm.inconnu" },
    { name: "bpm.metric", fields: { onClick: "a" } },
    { name: "bpm.skyMap", fields: { location: "Paris" } },
  ]) {
    const r = await call("check_screen", {
      plan: { target: "app", title: "Test", components: [item] },
    });
    expect(r.isError).toBe(true);
  }
});

test("MCP · une mesure de jauge et une alerte ne composent pas le même plan", async () => {
  for (const target of ["site", "app", "desktop", "extension"]) {
    const blocked = await call("prepare_screen", {
      target,
      intents: ["bpm.liveGauge sans warningAbove mais avec criticalAbove", "bpm.progressRing"],
    });
    const plan = JSON.parse(blocked.content[0].text);
    expect(plan.example).toBeNull();
    expect(plan.steps[0]).toMatchObject({ action: "integrate", options: [{ name: "bpm.liveGauge" }] });
    expect(plan.steps[0].limitation).toContain("seuils d’alerte");
    expect(plan.controls.map((entry: { name: string }) => entry.name)).toEqual(["bpm.progressRing"]);

    const unspecified = await call("prepare_screen", { target, intents: ["bpm.liveGauge avec seuil"] });
    const unclear = JSON.parse(unspecified.content[0].text);
    expect(unclear.example).toBeNull();
    expect(unclear.steps[0]).toMatchObject({ action: "review", limitation: expect.stringContaining("Précisez") });

    const ready = await call("prepare_screen", { target, intents: ["bpm.liveGauge sans seuil critique"] });
    const proposal = JSON.parse(ready.content[0].text);
    expect(proposal.steps[0].action).toBe("ready");
    expect(proposal.example.components).toEqual([{ name: "bpm.liveGauge" }]);
    const validation = await call("check_screen", { plan: proposal.example });
    expect(validation.isError).toBeFalsy();
    expect(JSON.parse(validation.content[0].text).valid).toBe(true);
  }
}, 15000);
