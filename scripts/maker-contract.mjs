/** Resolve the installed React API for a code generator. Run in the consumer, not in Core. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const compare = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);

export function verifyIndex(rows, expected) {
  assert.ok(Array.isArray(rows) && rows.length, "Empty index");
  const names = rows.map((r) => r.name).sort();
  assert.equal(new Set(names).size, names.length, "Duplicate component");
  assert.deepEqual(names, [...expected].sort(), "Component list mismatch");
}

export function linkPlans(contract, studio) {
  assert.equal(studio.core, contract.version, "Wrong Core version");
  assert.equal(studio.schema, 1, "Unsupported plan schema");
  assert.deepEqual([...studio.targets].sort(), [
    "app",
    "desktop",
    "extension",
    "site",
  ]);
  verifyIndex(
    studio.components,
    contract.components.map((c) => c.name),
  );
  const controls = new Map(studio.components.map((c) => [c.name, c]));
  return contract.components.map((c) => {
    const row = controls.get(c.name);
    assert.equal(typeof row.insertable, "boolean", c.name);
    if (!row.insertable) {
      assert.equal(row.fields, undefined, c.name);
      return { ...c, studio: { insertable: false } };
    }
    assert.equal(typeof row.sampleOnly, "boolean", c.name);
    assert.ok(
      Array.isArray(row.fields) &&
        (row.fields.length || row.sampleOnly) &&
        row.fields.every(
          (f) => typeof f === "string" && f.trim() === f && f.length,
        ) &&
        new Set(row.fields).size === row.fields.length,
      c.name,
    );
    return {
      ...c,
      studio: {
        insertable: true,
        sampleOnly: row.sampleOnly,
        configurable: row.fields.length > 0,
        fields: row.fields,
      },
    };
  });
}

export async function inspectCore(directory) {
  const local = createRequire(resolve(directory, "package.json"));
  const ts = local("typescript");
  const entry = local.resolve("@blueprint-modular/core");
  const root = resolve(entry, "../..");
  const pkg = read(join(root, "package.json"));
  assert.equal(pkg.name, "@blueprint-modular/core");
  const registry = read(join(root, "dist/catalogue.json"));
  assert.equal(pkg.version, registry.version);
  const cjs = local("@blueprint-modular/core");
  const esm = await import(pathToFileURL(join(root, pkg.exports["."].import)));
  const expected = Object.keys(esm.bpm).map((k) => "bpm." + k);
  verifyIndex(registry.components, expected);
  verifyIndex(
    Object.keys(cjs.bpm).map((k) => ({ name: "bpm." + k })),
    expected,
  );
  const file = join(root, pkg.exports["."].types);
  const program = ts.createProgram([file], {
    // React Leaflet 5 uses a private type path in LayersControl and SVGOverlay.
    paths: {
      "@react-leaflet/core/lib/context": [
        resolve(directory, "node_modules/@react-leaflet/core/lib/context.d.ts"),
      ],
    },
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    strict: true,
    skipLibCheck: false,
    allowSyntheticDefaultImports: true,
    types: [],
    noEmit: true,
  });
  const check = program.getTypeChecker();
  const source = program.getSourceFile(file);
  assert.ok(source, "Missing declaration file");
  const errors = ts
    .getPreEmitDiagnostics(program)
    .filter((d) => d.category === ts.DiagnosticCategory.Error);
  if (errors.length)
    throw Error(
      errors
        .slice(0, 5)
        .map(
          (e) =>
            "TS" +
            e.code +
            " " +
            ts.flattenDiagnosticMessageText(e.messageText, " "),
        )
        .join("\n"),
    );
  const exports = check.getExportsOfModule(check.getSymbolAtLocation(source));
  function lookup(name) {
    const s = exports.find((x) => x.name === name);
    assert.ok(s, "Missing export " + name);
    return s.flags & ts.SymbolFlags.Alias ? check.getAliasedSymbol(s) : s;
  }
  function display(t) {
    return check
      .typeToString(
        t,
        undefined,
        ts.TypeFormatFlags.NoTruncation |
          ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
      )
      .replace(/import\("[^"]+"\)\./g, "");
  }
  function fields(type, owner) {
    assert.ok(
      !type.isUnion() && !check.isArrayType(type),
      owner + " needs an explicit object variant",
    );
    const rows = check.getPropertiesOfType(type).map((symbol) => {
      const t = check.getTypeOfSymbolAtLocation(
        symbol,
        symbol.valueDeclaration ?? source,
      );
      assert.notEqual(
        t.intrinsicName,
        "error",
        owner + "." + symbol.name + " unresolved",
      );
      const inherited =
        symbol.declarations?.some((d) =>
          d
            .getSourceFile()
            .fileName.replaceAll("\\", "/")
            .includes("/@types/react/"),
        ) ?? false;
      return {
        name: symbol.name,
        inherited,
        type: display(t),
        required: !(symbol.flags & ts.SymbolFlags.Optional),
        default: null,
        description: ts.displayPartsToString(
          symbol.getDocumentationComment(check),
        ),
      };
    });
    assert.ok(rows.length, owner + " has no resolved properties");
    return rows;
  }
  const bpm = lookup("bpm");
  const components = check
    .getPropertiesOfType(check.getTypeOfSymbolAtLocation(bpm, source))
    .map((member) => {
      const key = member.name,
        name = "bpm." + key;
      for (const api of [esm, cjs])
        assert.equal(typeof api.bpm[key], "function", name);
      const signatures = check
        .getTypeOfSymbolAtLocation(member, source)
        .getCallSignatures();
      assert.equal(signatures.length, 1, name);
      const [arg] = signatures[0].parameters;
      assert.equal(signatures[0].parameters.length, 1, name);
      const raw = check.getTypeOfSymbolAtLocation(arg, arg.valueDeclaration);
      let obj = check.getNonNullableType(raw);
      // Present the object form to the generator, not the array or children shorthand.
      if (key === "page" || key === "tabs") {
        const marker = key === "page" ? "PageProps" : "TabsProps";
        const variants = obj.isUnion() ? obj.types : [obj];
        const choices = variants.filter((t) => t.symbol?.name === marker);
        assert.equal(choices.length, 1, name);
        obj = choices[0];
      }
      const variants =
        key === "dataExplorer" && obj.isUnion()
          ? obj.types.map((t) => ({
              name: t.symbol.name,
              fields: fields(t, name),
            }))
          : [];
      if (variants.length) {
        // The analytics mode has additional mandatory props. Never flatten the union.
        assert.deepEqual(variants.map((v) => v.name).sort(), [
          "DataExplorerAnalyticsProps",
          "DataExplorerClassicProps",
        ]);
        obj = obj.types.find(
          (t) => t.symbol.name === "DataExplorerClassicProps",
        );
      }
      return {
        name,
        ...(variants.length
          ? { variants, defaultVariant: "DataExplorerClassicProps" }
          : {}),
        signature:
          name +
          "(" +
          arg.name +
          (arg.valueDeclaration.questionToken ? "?" : "") +
          ": " +
          display(raw) +
          ")",
        props: fields(obj, name),
        subTypeRefs:
          key === "table" ? ["TableColumn"] : variants.map((v) => v.name),
      };
    })
    .sort(compare);
  verifyIndex(components, expected);
  const column = check.getDeclaredTypeOfSymbol(lookup("TableColumn"));
  const subTypes = {
    TableColumn: { name: "TableColumn", fields: fields(column, "TableColumn") },
  };
  for (const c of components)
    for (const variant of c.variants ?? []) subTypes[variant.name] = variant;
  return { version: pkg.version, components, subTypes };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const contract = await inspectCore(process.cwd());
  if (process.argv[2])
    contract.components = linkPlans(contract, read(process.argv[2]));
  console.log(JSON.stringify(contract, null, 2));
}

// The full contract preserves native React attributes. The generation prompt
// only needs Core fields and any required inherited properties.
export function generatorInput(contract) {
  return {
    ...contract,
    components: contract.components.map((c) => {
      const props = c.props.filter((p) => !p.inherited || p.required);
      assert.ok(props.length, c.name);
      return { ...c, props };
    }),
  };
}
