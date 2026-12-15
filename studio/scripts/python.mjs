// Bundle the same contracts and React renderer as Studio, without a second
// catalogue or any dependency on npm at consumer install time.
import { buildSync } from "esbuild";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { assets } from "./assets.mjs";
import { catalogue } from "../src/bridge.js";

const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "studio.json"), JSON.stringify(catalogue()));
buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
      import {check} from "./src/bridge.js";
      import {readPlan} from "./src/assistant.js";
      import {produce,archive} from "./src/pack.js";
      const assets = ${JSON.stringify(assets())};
      export function compile(plan, format) {
        const report = check(plan);
        if (format === "check") return report;
        const {project} = readPlan(JSON.stringify(plan));
        if (format === "html") return produce(project, "html", assets);
        if (format === "zip") return archive(produce(project, project.target, assets));
        throw Error("Format inconnu");
      }
    `,
  },
  bundle: true,
  minify: true,
  platform: "browser",
  target: "es2022",
  format: "esm",
  outfile: join(dir, "studio.mjs"),
});
