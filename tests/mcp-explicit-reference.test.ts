import { expect, it } from "vitest";
import { artifactComponents } from "@/lib/artifact/guidance";
import catalog from "@/lib/generated/mcp-registry.json";
import { searchComponents, suggestComposition } from "@/lib/mcp/registry";

it("resolves one qualified name without proposing substitutes", () => {
  for (const { name } of catalog.components) {
    const search = searchComponents(name);
    expect(search.total, name).toBe(1);
    expect(search.results[0].name).toBe(name);
    expect(search.nextCursor).toBeUndefined();
    const app = suggestComposition(name, 3, "app");
    expect(app.suggestions.map(c => c.name)).toEqual([name]);
    const html = suggestComposition(name, 3, "html");
    expect(html.suggestions.map(c => c.name)).toEqual(artifactComponents.has(name) ? [name] : []);
    if (!artifactComponents.has(name)) expect(html.fallback).toBeDefined();
  }
  expect(searchComponents(" BPM.ORGCHART ").results.map(c => c.name)).toEqual(["bpm.orgChart"]);
});

it("does not turn a missing identifier into a generic match for bpm", () => {
  for (const query of ["bpm.absentComponent", "bpm.lineChartExtra", "bpm.no-such-block"]) {
    expect(searchComponents(query).results).toEqual([]);
    expect(suggestComposition(query).suggestions).toEqual([]);
  }
});

it("keeps free-form and unqualified searches on the lexical path", () => {
  expect(searchComponents("table").total).toBeGreaterThan(1);
  expect(searchComponents("bpm.metric et bpm.progress").total).toBeGreaterThan(1);
  expect(suggestComposition("CRM").suggestions.map(c => c.name)).toContain("bpm.crud");
});
