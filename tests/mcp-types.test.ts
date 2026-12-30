import { execFileSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";
import registry from "@/lib/generated/mcp-registry.json";
import types from "@/lib/generated/mcp-types.json";
import { componentDetail, getComponent } from "@/lib/mcp/registry";

/** get_component names types in its props: it must also say what they are. */
describe("types nommés par les props", () => {
  it("le fichier servi est celui que les sources produisent", { timeout: 120_000 }, () => {
    const root = path.resolve(__dirname, "..");
    expect(() =>
      execFileSync("node", ["scripts/generate-mcp-types.mjs", "--check"], { cwd: root, stdio: "pipe" }),
    ).not.toThrow();
  });

  it("chaque entrée appartient à un composant du catalogue", () => {
    const slugs = new Set(registry.components.map((c) => c.slug));
    expect(Object.keys(types).filter((slug) => !slugs.has(slug))).toEqual([]);
  });

  it("get_component livre la forme d'une colonne de tableau", () => {
    const detail = componentDetail(getComponent("bpm.table")!);
    expect(detail.props).toContain("TableColumn");
    expect(detail.types).toContain("interface TableColumn");
    expect(detail.types).toContain("interface InterpretContext");
  });

  it("un type cité en tête des props est déclaré", () => {
    // Types written right after a prop name, before its description.
    const missing: string[] = [];
    for (const c of registry.components) {
      const declared = (types as Record<string, string>)[c.slug] ?? "";
      for (const line of (c.props ?? "").split("\n")) {
        const type = /^\s*\w+[*?]?:\s*([A-Z]\w+)(?:\[\])?\s*(?:—|$)/.exec(line)?.[1];
        if (type && !/^(React|ReactNode|ReactElement|Record|Date|Array|Partial|Set|Map|File|Blob|Promise)$/.test(type))
          if (!new RegExp(`\\b(interface|type|enum) ${type}\\b`).test(declared)) missing.push(`${c.slug}:${type}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
