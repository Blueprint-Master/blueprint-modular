import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import registry from "@/lib/generated/mcp-registry.json";
import { bpm } from "@/packages/core/src/bpm";

/**
 * Every example served by get_component is compiled against the types the
 * package is built from.
 *
 * An agent copies the example before it reads the props. An example that does
 * not parse, names a prop that does not exist or gives a value of the wrong
 * shape sends every caller down the same wrong path.
 *
 * Names the caller is expected to own (state, handlers, data) stay free: they
 * are declared as parameters. A free name that is a component of the catalogue
 * is a fault: the example must call it through `bpm.`.
 */

const ROOT = path.resolve(__dirname, "..");
const ENTRY = path.join(ROOT, "__mcp_examples__.tsx");

interface Example {
  slug: string;
  code: string;
}

const CATALOGUE = new Set(registry.components.map((c) => c.slug.toLowerCase()));

function parses(code: string): boolean {
  const out = ts.transpileModule(`const x = (\n${code}\n);`, {
    reportDiagnostics: true,
    compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2020 },
    fileName: "x.tsx",
  });
  return !out.diagnostics?.length;
}

function prove(examples: Example[]): Record<string, string> {
  const faults: Record<string, string> = {};
  const typed = examples.filter((e) => parses(e.code) || ((faults[e.slug] = "ne s'analyse pas"), false));

  const config = ts.parseJsonConfigFileContent(
    ts.readConfigFile(path.join(ROOT, "tsconfig.json"), ts.sys.readFile).config,
    ts.sys,
    ROOT,
  );
  const options = { ...config.options, strict: true, noImplicitAny: true, noEmit: true, incremental: false };
  let source = "";
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (file) => file === ENTRY || fileExists.call(host, file);
  host.readFile = (file) => (file === ENTRY ? source : readFile.call(host, file));
  host.getSourceFile = (file, ...rest) =>
    file === ENTRY
      ? ts.createSourceFile(file, source, ts.ScriptTarget.ES2020, true, ts.ScriptKind.TSX)
      : getSourceFile.call(host, file, ...rest);

  // One example per line after a two-line header: a diagnostic's line names its example.
  const free = new Map<string, Set<string>>();
  let program: ts.Program | undefined;
  const check = () => {
    source =
      'import React from "react";\nimport { bpm } from "./packages/core/src/bpm";\n' +
      typed
        .map((e, i) => {
          const names = [...(free.get(e.slug) ?? [])].map((n) => `${n}: any`).join(", ");
          return `export const e${i} = (${names}) => (${e.code.replace(/\s*\n\s*/g, " ")}); void React;`;
        })
        .join("\n");
    program = ts.createProgram([ENTRY], options, host, program);
    const file = program.getSourceFile(ENTRY)!;
    return program.getSemanticDiagnostics(file).map((d) => ({
      example: typed[file.getLineAndCharacterOfPosition(d.start ?? 0).line - 2],
      code: d.code,
      text: ts.flattenDiagnosticMessageText(d.messageText, " "),
    }));
  };

  // First pass: find the names each example leaves to its caller.
  for (const d of check()) {
    const name = /^(?:Cannot find name|No value exists in scope for the shorthand property) '(\w+)'/.exec(d.text)?.[1];
    if (!name || !d.example) continue;
    if (CATALOGUE.has(name.toLowerCase())) faults[d.example.slug] = `${name} doit s'écrire bpm.${name[0].toLowerCase()}${name.slice(1)}`;
    else free.set(d.example.slug, (free.get(d.example.slug) ?? new Set()).add(name));
  }
  // Second pass: with those names supplied, what remains is a fault of the example.
  for (const d of check()) if (d.example && !faults[d.example.slug]) faults[d.example.slug] = `TS${d.code} ${d.text}`.slice(0, 220);
  return faults;
}

describe("exemples du catalogue MCP", () => {
  const examples: Example[] = registry.components.map((c) => ({ slug: c.slug, code: c.example ?? "" }));

  it("chaque composant porte un exemple", () => {
    expect(examples.filter((e) => !e.code.trim()).map((e) => e.slug)).toEqual([]);
  });

  it("le contrôle distingue un exemple juste d'un exemple faux", { timeout: 180_000 }, () => {
    const faults = prove([
      { slug: "juste", code: 'bpm.metric({ label: "CA", value: 1200 })' },
      { slug: "libre", code: "bpm.input({ value: email, onChange: setEmail })" },
      { slug: "prop-inventee", code: 'bpm.metric({ label: "CA", value: 1200, inventee: true })' },
      { slug: "valeur-fausse", code: 'bpm.badge({ children: "Payé", variant: "inventee" })' },
      { slug: "illisible", code: "bpm.table({ columns: [...], data: rows })" },
      { slug: "hors-bpm", code: "bpm.column({ children: [<Card />] })" },
    ]);
    expect(Object.keys(faults).sort()).toEqual(["hors-bpm", "illisible", "prop-inventee", "valeur-fausse"]);
  });

  it("chaque exemple se compile contre les types du paquet", { timeout: 180_000 }, () => {
    expect(prove(examples)).toEqual({});
  });

  it("chaque exemple qui ne dépend de rien se rend côté serveur", () => {
    const rendered: string[] = [];
    const faults: Record<string, string> = {};
    for (const { slug, code } of examples) {
      const js = ts.transpileModule(`(${code})`, {
        compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020 },
        fileName: "x.tsx",
      }).outputText.replace(/;\s*$/, "");
      let element: React.ReactElement;
      try {
        element = new Function("bpm", "React", `return ${js}`)(bpm, React);
      } catch (error) {
        // A missing name belongs to the caller: the typed pass covers that example.
        if (!(error instanceof ReferenceError)) faults[slug] = String(error);
        continue;
      }
      try {
        renderToStaticMarkup(element);
        rendered.push(slug);
      } catch (error) {
        faults[slug] = String(error).slice(0, 220);
      }
    }
    expect(faults).toEqual({});
    // Floor, raised only: with none rendered the check above would pass on nothing.
    expect(rendered.length).toBeGreaterThanOrEqual(130);
  });
});
