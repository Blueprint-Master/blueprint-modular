import { expect, it } from "vitest";
import registry from "@/lib/generated/mcp-registry.json";
import annotations from "@/lib/semantics/bpm-semantics.json";
import { componentDetail, getComponent, PROVEN_FROM, usageOf } from "@/lib/mcp/registry";

it("derives the status from measured use and leaves the annotation untouched", () => {
  const source: Record<string, { status: string }> = annotations.components;
  for (const entry of registry.components) {
    const annotation = source[entry.slug];
    const detail = componentDetail(getComponent(entry.name)!);
    expect(detail.status, entry.name).toBe(usageOf(entry.slug).passed >= PROVEN_FROM ? "proven" : "available");
    expect(detail.descriptionEn, entry.name).toBeTruthy();
    expect(detail.semantics, entry.name).toEqual(annotation ?? null);
  }
});
