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

const payload = (response: { content: { text: string }[] }) =>
  JSON.parse(response.content[0].text);

test("MCP · le parcours paginé restitue le catalogue complet une fois", async () => {
  const names: string[] = [];
  let cursor: string | undefined;
  do {
    const page = payload(await call("list_components", { cursor }));
    expect(page.total).toBe(TOTAL);
    expect(page.components.length).toBeGreaterThan(0);
    expect(page.components.length).toBeLessThanOrEqual(25);
    for (const component of page.components) names.push(component.name);
    expect(names.length).toBeLessThanOrEqual(TOTAL);
    cursor = page.nextCursor;
  } while (cursor);
  expect(names).toHaveLength(TOTAL);
  expect(new Set(names).size).toBe(TOTAL);
});

test("MCP · la suite d’une recherche accepte la casse et les espaces extérieurs", async () => {
  const first = payload(await call("search_components", { query: "graphique" }));
  expect(first.nextCursor).toBeTruthy();
  const second = payload(await call("search_components", {
    query: "  GRAPHIQUE  ",
    cursor: first.nextCursor,
  }));
  expect(second.total).toBe(first.total);
  expect(second.results.length).toBeGreaterThan(0);
  const names = new Set(first.results.map((item) => item.name));
  expect(second.results.every((item) => !names.has(item.name))).toBe(true);
});

test.each([
  ["requête modifiée", "search_components", { query: "graphique" }, "search_components", { query: "tableau" }],
  ["catégorie modifiée", "list_components", {}, "list_components", { category: "Graphiques" }],
  ["liste réutilisée en recherche", "list_components", {}, "search_components", { query: "graphique" }],
  ["recherche réutilisée en liste", "search_components", { query: "graphique" }, "list_components", {}],
] as const)("MCP · refus d’un curseur hors requête avec reprise : %s", async (
  _case, firstTool, firstArgs, tool, args,
) => {
  const previous = payload(await call(firstTool, firstArgs));
  expect(previous.nextCursor).toBeTruthy();
  const firstPage = payload(await call(tool, args));
  const result = await call(tool, { ...args, cursor: previous.nextCursor });
  expect(result.isError).toBe(true);
  expect(payload(result)).toEqual({
    error: expect.stringMatching(/Curseur/),
    hint: expect.stringMatching(/sans le paramètre 'cursor'/),
  });
  expect(payload(await call(tool, args))).toEqual(firstPage);
});

test("MCP · un curseur historique sans contexte demande de reprendre la première page", async () => {
  const result = await call("list_components", {
    cursor: Buffer.from(JSON.stringify({ o: 25 })).toString("base64url"),
  });
  expect(result.isError).toBe(true);
  expect(payload(result).hint).toMatch(/sans le paramètre 'cursor'/);
});

test("MCP · l’absence de correspondance sans curseur est un résultat valide", async () => {
  const result = await call("search_components", { query: "qyzzxq" });
  expect(result.isError).toBeUndefined();
  expect(payload(result)).toMatchObject({ total: 0, returned: 0, results: [] });
  expect(payload(result).nextCursor).toBeUndefined();
});


function filePreview(size: number, title = "consigne-locale.txt") {
  return {
    name: "bpm.filePreview",
    fields: { title, body: "text/plain", lines: "A".repeat(size - 1) + "Z" },
  };
}

function screenPlan(components: ReturnType<typeof filePreview>[]) {
  return { target: "site", title: "Consignes de recette", components };
}

test.each([3999, 4000, 4001, 12000, 20000])(
  "check_screen garde le texte de filePreview accepté dans Studio (%i)",
  async (size) => {
    const plan = screenPlan([filePreview(size)]);
    const expected = check(plan);
    expect(expected.items[0].defaults).toEqual([]);
    const result = await call("check_screen", { plan });
    expect(result.isError).not.toBe(true);
    expect(JSON.parse(result.content[0].text)).toEqual(
      JSON.parse(JSON.stringify(expected)),
    );
  },
);

test("check_screen conserve la limite métier et le refus d'un type hors périmètre", async () => {
  const sizeError = screenPlan([filePreview(20001)]);
  const typeError = screenPlan([filePreview(4001)]);
  typeError.components[0].fields.body = "application/pdf";
  for (const plan of [sizeError, typeError]) {
    expect(() => check(plan)).toThrow();
    const result = await call("check_screen", { plan });
    expect(result.isError).toBe(true);
    expect(JSON.parse(result.content[0].text)).toMatchObject({
      error: expect.stringContaining("Aperçu de texte embarqué"),
      hint: expect.any(String),
    });
  }
});

test("check_screen refuse au-delà du budget JSON cumulé, même si Studio accepte", async () => {
  const components = [filePreview(16000, "a.txt"), filePreview(16000, "b.txt"), filePreview(1, "c.txt")];
  const base = JSON.stringify(screenPlan(components)).length;
  components[2] = filePreview(48000 - base + 1, "c.txt");
  const plan = screenPlan(components);
  expect(JSON.stringify(plan)).toHaveLength(48000);
  expect(check(plan).valid).toBe(true);
  const accepted = await call("check_screen", { plan });
  expect(accepted.isError).not.toBe(true);
  components[2].fields.lines += "X";
  expect(JSON.stringify(plan)).toHaveLength(48001);
  expect(check(plan).valid).toBe(true);
  const refused = await call("check_screen", { plan });
  expect(refused.isError).toBe(true);
  expect(JSON.parse(refused.content[0].text)).toMatchObject({
    error: expect.stringContaining("Plan trop volumineux"),
    hint: expect.stringMatching(/Studio/),
  });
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
