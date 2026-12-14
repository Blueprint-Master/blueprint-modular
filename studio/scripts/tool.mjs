import { compileIdentity } from "@blueprint-modular/core/foundations";
import { readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import {
  auditProduct,
  targets,
  sample,
  kit,
  tokens,
  identity,
  validate,
} from "../src/engine.js";
import reference from "../src/reference.js";
import { produce, archive, json } from "../src/pack.js";
const [cmd, file, out] = process.argv.slice(2);
import { find, info, plan, compose } from "../src/planner.js";
const targetSchema = { type: "string", enum: Object.keys(targets) },
  textSchema = { type: "string", minLength: 1, maxLength: 500 };
import { recipes } from "../src/recipes.js";
import { prepare, check } from "../src/bridge.js";
const tools = [
  [
    "find_components",
    "Rechercher une intention FR/EN. Vérifier status et studio.insertable avant de choisir.",
    { target: targetSchema, query: textSchema },
  ],
  [
    "describe_component",
    "Lire le contrat React, les limites et les champs Studio d’un identifiant exact bpm.*.",
    { name: textSchema },
  ],
  [
    "plan_screen",
    "Une intention par élément. components est nul si un arbitrage ou du code reste nécessaire.",
    {
      target: targetSchema,
      intents: { type: "array", minItems: 1, maxItems: 12, items: textSchema },
    },
  ],
  [
    "compose_project",
    "Produire le JSON Studio validé. Utiliser uniquement des noms exacts et les champs studio.fields. Aucun déploiement.",
    {
      target: targetSchema,
      title: { type: "string", minLength: 1, maxLength: 60 },
      components: {
        type: "array",
        minItems: 1,
        maxItems: 58,
        items: {
          type: "object",
          properties: {
            name: { type: "string", pattern: "^bpm[.][a-zA-Z0-9_]+$" },
            fields: {
              type: "object",
              additionalProperties: { type: "string" },
            },
          },
          required: ["name"],
          additionalProperties: false,
        },
      },
    },
  ],
  [
    "product_identity",
    "Compiler les thèmes web et Android",
    { project: { type: "object" } },
  ],
  [
    "list_recipes",
    "Lire six exemples configurés. Transmettre uniquement target, title et components à compose_project.",
    {},
  ],
  [
    "prepare_screen",
    "Limiter les fiches aux intentions résolues. Si example est nul, résoudre les obstacles avant de composer.",
    {
      target: targetSchema,
      intents: {
        type: "array",
        minItems: 1,
        maxItems: 12,
        items: { type: "string", minLength: 1, maxLength: 240 },
      },
    },
  ],
  [
    "check_screen",
    "Valider un plan sans écriture et signaler les exemples repris par défaut.",
    { plan: { type: "object" } },
  ],
  ["list_blocks", "Lister les blocs composables et leurs attributs", {}],
  [
    "lookup_bpm",
    "Chercher dans la référence de @blueprint-modular/core 0.4.3",
    { query: { type: "string" } },
  ],
  [
    "create_project",
    "Créer un projet de départ",
    { target: { enum: Object.keys(targets) } },
  ],
  [
    "audit_project",
    "Contrôler le projet sans écriture",
    { project: { type: "object" } },
  ],
  [
    "design_tokens",
    "Extraire les variables de style",
    { project: { type: "object" } },
  ],
];
function run(name, args = {}) {
  const { query, target, project } = args;
  const schema = (
    ["list_recipes", "prepare_screen", "check_screen"].includes(name)
      ? tools
      : tools.slice(0, 4)
  ).find((t) => t[0] === name)?.[2];
  if (
    schema &&
    (Object.keys(args).some((k) => !Object.hasOwn(schema, k)) ||
      Object.keys(schema).some((k) => !Object.hasOwn(args, k)))
  )
    throw Error("Paramètres inconnus ou manquants.");
  switch (name) {
    case "prepare_screen":
      return prepare(target, args.intents);
    case "check_screen":
      return check(args.plan);
    case "find_components":
      return find(query, target);
    case "describe_component":
      return info(args.name);
    case "plan_screen":
      return plan(args.intents, target);
    case "compose_project":
      return compose(args);
    case "product_identity":
      return compileIdentity(identity(validate(project)));
    case "list_recipes":
      return recipes;
    case "list_blocks":
      return kit;
    case "lookup_bpm":
      if (typeof query !== "string") throw Error("query");
      return find(query, target || "site").candidates.map((c) =>
        reference.find((r) => "bpm." + r[0] === c.name),
      );
    case "create_project":
      if (!Object.hasOwn(targets, target)) throw Error("target");
      return sample(target);
    case "audit_project":
      return auditProduct(project);
    case "design_tokens":
      return tokens(validate(project));
    default:
      throw Error("Outil inconnu");
  }
}
if (cmd === "mcp") {
  for await (const line of createInterface({ input: process.stdin })) {
    let id = null;
    try {
      const r = JSON.parse(line);
      if (r.id === undefined) continue;
      id = r.id;
      let result;
      switch (r.method) {
        case "initialize":
          result = {
            protocolVersion: [
              "2024-11-05",
              "2025-03-26",
              "2025-06-18",
              "2025-11-25",
            ].includes(r.params?.protocolVersion)
              ? r.params.protocolVersion
              : "2025-06-18",
            capabilities: { tools: {} },
            serverInfo: { name: "modular", version: "2.5.0" },
          };
          break;
        case "ping":
          result = {};
          break;
        case "tools/list":
          result = {
            tools: tools.map(([name, description, properties]) => ({
              name,
              description,
              inputSchema: {
                type: "object",
                properties,
                required: Object.keys(properties),
                additionalProperties: false,
              },
            })),
          };
          break;
        case "tools/call":
          try {
            result = {
              content: [
                {
                  type: "text",
                  text: json(run(r.params.name, r.params.arguments)),
                },
              ],
            };
          } catch (e) {
            result = {
              isError: true,
              content: [{ type: "text", text: e.message }],
            };
          }
          break;
        default:
          console.log(
            JSON.stringify({
              jsonrpc: "2.0",
              id,
              error: { code: -32601, message: "Method not found" },
            }),
          );
          continue;
      }
      console.log(JSON.stringify({ jsonrpc: "2.0", id, result }));
    } catch (e) {
      console.log(
        JSON.stringify({
          jsonrpc: "2.0",
          id,
          error: { code: -32700, message: e.message },
        }),
      );
    }
  }
} else if (cmd === "recipes") console.log(json(recipes));
else if (cmd === "prepare")
  console.log(json(prepare(file, process.argv.slice(4))));
else if (cmd === "check")
  console.log(json(check(JSON.parse(readFileSync(file, "utf8")))));
else if (cmd === "find") console.log(json(find(out, file)));
else if (cmd === "describe") console.log(json(info(file)));
else if (cmd === "plan") console.log(json(plan(process.argv.slice(4), file)));
else if (cmd === "compose")
  console.log(
    json(run("compose_project", JSON.parse(readFileSync(file, "utf8")))),
  );
else if (cmd === "create") {
  console.log(json(run("create_project", { target: file })));
} else if (cmd === "audit" || cmd === "build") {
  const p = JSON.parse(readFileSync(file, "utf8")),
    errors = auditProduct(p);
  if (errors.length || cmd === "audit") {
    console.log(json(errors));
    process.exitCode = errors.length ? 1 : 0;
  } else {
    const assets = JSON.parse(
      readFileSync(new URL("./assets.json", import.meta.url)),
    );
    writeFileSync(out, archive(produce(p, p.target, assets)), { flag: "wx" });
  }
} else
  console.log(
    "node modular.mjs create site|app|desktop|extension / audit project.json / build project.json output.zip / find site intention / describe bpm.name / plan site intent1 intent2 / compose plan.json / mcp",
  );
