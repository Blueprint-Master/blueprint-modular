#!/usr/bin/env node
/**
 * Writes lib/generated/mcp-types.json: for each bpm.* component, the
 * declarations of every named type its props refer to.
 *
 * The props listing names types such as TableColumn or GanttTask. Without
 * their shape an agent has to guess, and a guessed field compiles nowhere.
 * Declarations are read from the sources the package is built from.
 *
 *   node scripts/generate-mcp-types.mjs           writes the file
 *   node scripts/generate-mcp-types.mjs --check   fails when the committed file is stale
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(root, "lib/generated/mcp-types.json");
const entry = path.join(root, "__mcp_types__.ts");
const source = 'import { bpm } from "./packages/core/src/bpm";\nexport const all = bpm;\n';
/** One component must not flood the answer: the largest contracts are maps. */
const LIMIT = 6000;

const config = ts.parseJsonConfigFileContent(
  ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile).config, ts.sys, root);
const host = ts.createCompilerHost(config.options);
const read = host.readFile.bind(host), exists = host.fileExists.bind(host), get = host.getSourceFile.bind(host);
host.fileExists = (file) => file === entry || exists(file);
host.readFile = (file) => (file === entry ? source : read(file));
host.getSourceFile = (file, ...rest) =>
  file === entry ? ts.createSourceFile(file, source, ts.ScriptTarget.ES2020, true) : get(file, ...rest);
const program = ts.createProgram([entry], { ...config.options, noEmit: true }, host);
const checker = program.getTypeChecker();

const own = (decl) => {
  const file = decl.getSourceFile().fileName;
  return file.startsWith(root) && !file.includes("/node_modules/");
};
const named = (decl) => ts.isInterfaceDeclaration(decl) || ts.isTypeAliasDeclaration(decl) || ts.isEnumDeclaration(decl);

function text(decl) {
  return decl.getText()
    .replace(/^export\s+(declare\s+)?/, "")
    .replace(/\/\*\*[\s\S]*?\*\//g, (doc) => (doc.length > 200 ? "" : doc))
    .replace(/\n\s*\n/g, "\n");
}

/** Named declarations reachable from a node, nearest first. */
function collect(start, skip) {
  const found = new Map();
  const queue = [start];
  while (queue.length) {
    const node = queue.shift();
    const visit = (child) => {
      const name = ts.isTypeReferenceNode(child) ? child.typeName
        : ts.isExpressionWithTypeArguments(child) ? child.expression : null;
      if (name) {
        let symbol = checker.getSymbolAtLocation(name);
        if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
        const decl = symbol?.declarations?.find((d) => named(d) && own(d));
        if (decl && decl !== skip && !found.has(symbol.name)) {
          found.set(symbol.name, decl);
          queue.push(decl);
        }
      }
      ts.forEachChild(child, visit);
    };
    ts.forEachChild(node, visit);
  }
  return found;
}

const all = checker.getTypeOfSymbol(checker.getSymbolAtLocation(
  program.getSourceFile(entry).statements[1].declarationList.declarations[0].name));
const result = {};
let cut = 0;
for (const member of all.getProperties()) {
  const signature = checker.getTypeOfSymbol(member).getCallSignatures()[0];
  const props = signature?.parameters[0] && checker.getTypeOfSymbol(signature.parameters[0]);
  if (!props) continue;
  const found = new Map();
  // A convenience overload such as `TabsProps | TabsItems` has several roots.
  for (const part of props.isUnion() ? props.types : [props]) {
    const decl = (part.aliasSymbol ?? part.getSymbol())?.declarations?.find((d) => named(d) && own(d));
    const isProps = !part.aliasSymbol || !checker.isArrayType(checker.getDeclaredTypeOfSymbol(part.aliasSymbol));
    if (decl && !isProps) found.set(part.aliasSymbol.name, decl);
    const sources = decl ? [decl] : part.getProperties().flatMap((p) => p.declarations ?? []).filter(own);
    for (const source of sources)
      for (const [name, d] of collect(source, isProps ? decl : undefined)) if (!found.has(name)) found.set(name, d);
  }
  if (!found.size) continue;
  const kept = [], left = [];
  let size = 0;
  for (const [name, decl] of found) {
    const body = text(decl);
    if (size + body.length > LIMIT) left.push(name);
    else { kept.push(body); size += body.length; }
  }
  if (left.length) cut++;
  result[member.name.toLowerCase()] = kept.join("\n") +
    (left.length ? `\n// Also exported by the package: ${left.join(", ")}` : "");
}
const content = JSON.stringify(result, null, 1) + "\n";
if (process.argv.includes("--check")) {
  // The committed file is what the MCP serves: a stale one describes types that no longer exist.
  if (fs.readFileSync(out, "utf8") !== content) {
    console.error(`${path.relative(root, out)} is stale: run node scripts/generate-mcp-types.mjs`);
    process.exit(1);
  }
} else {
  fs.writeFileSync(out, content);
}
console.log(`${Object.keys(result).length} components with named types, ${cut} shortened → ${path.relative(root, out)}`);
