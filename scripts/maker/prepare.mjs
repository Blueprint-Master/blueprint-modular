/** Public fixture, created only in a clean consumer directory. */
import { readFileSync, writeFileSync } from "node:fs";
import { inspectCore, linkPlans } from "../maker-contract.mjs";
const contract = await inspectCore(process.cwd());
const studio = JSON.parse(readFileSync(process.argv[2], "utf8"));
const names = linkPlans(contract, studio).map(c => c.name);
const create = (name, data) => writeFileSync(name, data, { flag: "wx" });
create("allowed.ts", "export const ALLOWED_BPM_COMPONENTS = new Set<string>(" + JSON.stringify(names) + ");\n");
for (const name of ["demo.tsx.in", "negative.ts.in", "check.ts.in", "demo.css",
                    "browser.py", "bundle.mjs", "tsconfig.json"]) {
  create(name.replace(/\.in$/, ""), readFileSync(new URL(name, import.meta.url)));
}
