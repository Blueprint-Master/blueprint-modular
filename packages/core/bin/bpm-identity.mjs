#!/usr/bin/env node
import { readFileSync, mkdirSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  compileIdentity,
  identityExample,
  inspectIdentity,
} from "../dist/foundations/index.mjs";

const [command, file, out, ...extra] = process.argv.slice(2);
const json = (x) => JSON.stringify(x, null, 2) + "\n";
const usage =
  "bpm-identity init | check <identity.json> | build <identity.json> <new directory>";
try {
  if (command === "init" && file === undefined) {
    process.stdout.write(json(identityExample));
  } else {
    if (
      !file ||
      extra.length ||
      !((command === "check" && !out) || (command === "build" && out))
    )
      throw Error(usage);
    const stat = statSync(file);
    if (!stat.isFile() || stat.size > 65536)
      throw Error("Expected an identity file up to 64 KiB");
    const source = JSON.parse(readFileSync(file, "utf8"));
    const findings = inspectIdentity(source);
    if (findings.length) {
      process.stderr.write(json(findings));
      process.exitCode = 1;
    } else {
      const result = compileIdentity(source);
      if (command === "build") {
        // Fail before writing anything when the target already exists.
        mkdirSync(out);
        const put = (path, data) =>
          writeFileSync(join(out, path), data, { flag: "wx" });
        put("identity.json", json(result.identity));
        put("foundations.css", result.css + "\n");
        put("variables.json", json(result.variables));
        for (const [path, xml] of Object.entries(result.android)) {
          mkdirSync(join(out, "res", path.split("/")[0]), { recursive: true });
          put("res/" + path, xml);
        }
      }
      process.stdout.write(
        json({ ok: true, id: source.id, selector: result.selector }),
      );
    }
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
