// Bundle the editor and exports with the exact installed Core build. Only DM Sans is distributable here.
import {
  readFileSync as read,
  writeFileSync as write,
  mkdtempSync,
  cpSync,
  rmSync,
  mkdirSync,
  existsSync,
} from "node:fs";
import { execFileSync as run } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const root = fileURLToPath(new URL("../", import.meta.url));
process.chdir(root);
const json = (p) => JSON.parse(read(p, "utf8"));
const digest = (p, hash = "sha256", enc = "hex") =>
  createHash(hash).update(read(p)).digest(enc);
const core = resolve("packages/core");
const npm = (cwd, ...args) => run("npm", args, { cwd, stdio: "inherit" });
if (!existsSync(core + "/dist/catalogue.json")) {
  npm(core, "ci", "--ignore-scripts", "--no-fund", "--no-audit");
  npm(core, "run", "build");
}
const wd = mkdtempSync(join(tmpdir(), "modular-build-"));
const editor = join(wd, "editor");
const output = resolve("public/atelier");
try {
  cpSync("studio", editor, {
    recursive: true,
    filter: (f) => !/(^|\/)(node_modules|dist|vendor|\.git)($|\/)/.test(f),
  });
  // The gallery tests also verify the shared, reduced public assets. Mirror
  // their repository-relative path in the isolated editor workspace; they
  // remain outside editor/dist and are not part of exported exercises.
  mkdirSync(join(wd, "public"), { recursive: true });
  cpSync("public/product-previews", join(wd, "public/product-previews"), {
    recursive: true,
  });
  assert.deepEqual(Object.keys(json(editor + "/src/fonts.json")), ["DM Sans"]);
  const pkg = join(wd, "package");
  mkdirSync(pkg);
  for (const file of [
    "package.json",
    "dist",
    "bin",
    "USAGE.md",
    "OBJECTS.md",
    "LICENSE",
    "NOTICE",
  ])
    cpSync(join(core, file), join(pkg, file), {
      recursive: true,
      filter: (f) => !f.includes("/dist/assets/objects"),
    });
  const tar = editor + "/vendor/core.tgz";
  mkdirSync(editor + "/vendor");
  run("tar", ["-czf", tar, "package"], { cwd: wd });
  const lock = json(editor + "/package-lock.json");
  const entry = lock.packages["node_modules/@blueprint-modular/core"];
  assert.equal(entry.version, json(core + "/package.json").version);
  entry.integrity = "sha512-" + digest(tar, "sha512", "base64");
  write(editor + "/package-lock.json", JSON.stringify(lock, null, 2));
  npm(editor, "ci", "--ignore-scripts", "--no-fund", "--no-audit");
  const { catalogue, release } = await import(
    pathToFileURL(editor + "/src/bridge.js")
  );
  const manifest = catalogue();
  assert.equal(release.studio, json(editor + "/package.json").version);
  assert.equal(manifest.core, entry.version);
  assert.deepEqual(
    manifest.components.map((c) => c.name).sort(),
    json("lib/generated/mcp-registry.json")
      .components.map((c) => c.name)
      .sort(),
  );
  if (process.argv.includes("--python")) {
    run(process.execPath, ["scripts/python.mjs", resolve("bpm/static/assets")], {
      cwd: editor,
      stdio: "inherit",
    });
    for (const family of ["dm-sans", "material-symbols-outlined"]) {
      cpSync(resolve("bpm/frontend/node_modules/@fontsource-variable", family, "LICENSE"),
        resolve("bpm/static/assets", family + "-LICENSE.txt"));
    }
  } else {
    npm(editor, "test");
    if (process.env.MODULAR_VERIFY_EXPORTS === "1") {
      run(process.env.PYTHON || "python3", ["scripts/check-exports.py"], {
        cwd: editor,
        stdio: "inherit",
      });
    }
    npm(editor, "run", "build", "--", "--base=/atelier/");
    rmSync(output, { recursive: true, force: true });
    cpSync(editor + "/dist", output, { recursive: true });
    // The host and the preview use the same local family and the same plans.
    const font = editor+"/node_modules/@fontsource-variable/dm-sans";
    cpSync(font+"/files/dm-sans-latin-wght-normal.woff2",output+"/dm-sans.woff2");
    cpSync(font+"/LICENSE",output+"/dm-sans-license.txt");
    const { showcases, exercise } = await import(pathToFileURL(editor+"/src/showcases.js"));
    write(output+"/examples.json", JSON.stringify({ ...release, examples: showcases.map(exercise) }));
    write(output + "/catalogue.json", JSON.stringify(manifest));
    write(
      output + "/release.json",
      JSON.stringify(
        {
          ...release,
          total: manifest.components.length,
          insertable: manifest.components.filter((d) => d.insertable).length,
          examples: showcases.length,
          examplesSha256: digest(output + "/examples.json"),
          catalogueSha256: digest(output + "/catalogue.json"),
          coreSha256: digest(core + "/dist/catalogue.json"),
          mcp: "/api/mcp",
          editor: "/studio",
          assistant: "/studio?assistant=1",
        },
        null,
        2,
      ),
    );
  }
} finally {
  rmSync(wd, { recursive: true, force: true });
}
