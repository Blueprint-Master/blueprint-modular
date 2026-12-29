import { expect, test } from "vitest";
import { POST } from "../app/api/mcp/route";
import catalogue from "../lib/generated/mcp-registry.json";

test("the published catalogue exposes only resolvable associated and parent references", () => {
  const endpoints = new Set(catalogue.components.map(component => component.name));
  const links = catalogue.components.flatMap(component =>
    [...(component.associated ?? []), ...(component.parent ?? [])]
      .map(target => ({ source: component.name, target })));
  expect(links.length).toBeGreaterThan(0);
  expect(links.filter(link => !endpoints.has(link.target))).toEqual([]);
});

async function request(method: string, params: object) {
  const response = await POST(new Request("http://localhost/api/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "x-real-ip": "mcp-reference-fixture",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  }));
  expect(response.status).toBe(200);
  const wire = await response.text();
  return JSON.parse(wire.startsWith("{") ? wire :
    wire.split("\n").find(line => line.startsWith("data:"))!.slice(5)).result;
}

async function get(name: string) {
  const result = await request("tools/call", {
    name: "get_component", arguments: { name },
  });
  expect(result.isError).not.toBe(true);
  return JSON.parse(result.content[0].text);
}

test("get_component keeps valid associations but drops legacy labels without a catalogue endpoint", async () => {
  const detail = await get("bpm.dateRangePicker");
  expect(detail.associated).toEqual(["bpm.dateInput"]);
  expect(detail.parent).toEqual(["bpm.filterPanel"]);
  for (const name of [...detail.associated, ...detail.parent]) {
    expect((await get(name)).name).toBe(name);
  }
  expect(detail.status).toBe("uncurated");
});

test("tool discovery states how to interpret the review status", async () => {
  const catalog = await request("tools/list", {});
  const tool = catalog.tools.find(item => item.name === "get_component");
  expect(tool.description).toMatch(/uncurated.*proposées/);
  expect(tool.description).toMatch(/curated.*validation humaine/);
});
