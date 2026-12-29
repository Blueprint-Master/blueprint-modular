import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const core = "@blueprint-modular/core";
const directDependencies = [core, "react", "react-dom", "next", "typescript"];
const sha256 = /^[\da-f]{64}$/;
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

/** Qualify the local npm install used to replay a generated application. */
export function verifyInstalledRuntime(directory, expectedCoreDist) {
  assert.match(expectedCoreDist, sha256, "Supply the expected Core dist SHA-256");
  const root = realpathSync(directory);
  const modules = join(root, "node_modules");
  const manifestPath = join(root, "package.json");
  const manifest = readJson(manifestPath);
  const npmLockfile = existsSync(join(root, "npm-shrinkwrap.json"))
    ? "npm-shrinkwrap.json"
    : "package-lock.json";
  const lock = readJson(join(root, npmLockfile));
  const fromApp = createRequire(manifestPath);
  const versions = {};

  function verifyPackage(name, from) {
    const entry = realpathSync(from.resolve(name));
    const segments = relative(modules, entry).split(sep);
    assert.ok(segments[0] !== ".." && segments.length > 1, `${name} resolved outside the application install`);
    const start = segments.lastIndexOf("node_modules") + 1;
    const end = start + name.split("/").length;
    assert.equal(segments.slice(start, end).join("/"), name, `Unexpected module location for ${name}`);
    const packagePath = segments.slice(0, end).join("/");
    const installedRoot = join(modules, packagePath);
    const installed = readJson(join(installedRoot, "package.json"));
    const locked = lock.packages?.[`node_modules/${packagePath}`];
    assert.equal(installed.name, name);
    assert.ok(locked?.version, `${name} is absent from the lock`);
    assert.equal(installed.version, locked.version, `${name} installed version differs from the lock`);
    versions[name] = installed.version;
    return { entry, installedRoot };
  }

  const lockedRoot = lock.packages?.[""];
  const packages = new Map();
  for (const name of directDependencies) {
    const declared = manifest.dependencies?.[name] ?? manifest.devDependencies?.[name];
    const lockedPin = lockedRoot?.dependencies?.[name] ?? lockedRoot?.devDependencies?.[name];
    assert.ok(declared, `${name} is absent from the generated manifest`);
    assert.equal(declared, lockedPin, `${name} manifest pin differs from the lock`);
    packages.set(name, verifyPackage(name, fromApp));
    assert.equal(declared, versions[name], `${name} must be pinned in the generated manifest`);
  }
  const fromReactDom = createRequire(packages.get("react-dom").entry);
  const runtimeReact = verifyPackage("react", fromReactDom);
  assert.equal(runtimeReact.entry, packages.get("react").entry, "React DOM uses a separate React install");
  verifyPackage("scheduler", fromReactDom);

  const dist = join(packages.get(core).installedRoot, "dist");
  const digest = createHash("sha256")
    .update(readFileSync(join(dist, "index.mjs")))
    .update(Buffer.from([0]))
    .update(readFileSync(join(dist, "style.css")))
    .digest("hex");
  assert.equal(digest, expectedCoreDist, "Core dist bytes differ from the expected build");
  return { versions, coreDistSha256: digest, npmLockfile };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [directory, expectedCoreDist] = process.argv.slice(2);
  if (!directory || !expectedCoreDist) {
    console.error("Usage: node verify-installed-runtime.mjs <application> <core-dist-sha256>");
    process.exitCode = 2;
  } else {
    try {
      console.log(JSON.stringify(verifyInstalledRuntime(directory, expectedCoreDist), null, 2));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
}
