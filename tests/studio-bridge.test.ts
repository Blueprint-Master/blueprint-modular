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
