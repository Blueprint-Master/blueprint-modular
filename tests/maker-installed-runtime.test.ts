import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { verifyInstalledRuntime } from "../scripts/maker/verify-installed-runtime.mjs";

const core = "@blueprint-modular/core";
const dependencies = {
  [core]: "0.4.3",
  react: "19.0.1",
  "react-dom": "19.0.1",
  next: "15.5.9",
  typescript: "5.7.3",
};
const locked = { ...dependencies, scheduler: "0.25.0" };
const coreSource = "export {};";
const coreStyle = ".bpm-metric {}";
const digest = createHash("sha256").update(coreSource + "\0" + coreStyle).digest("hex");

describe("installed runtime of the generated application", () => {
  let scratch: string;
  let app: string;

  function write(path: string, value: string) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, value);
  }

  function install(modules: string, name: string, version: string) {
    const root = join(modules, name);
    write(join(root, "package.json"), JSON.stringify({ name, version, main: "index.js" }));
    write(join(root, "index.js"), "");
  }

  function writeLock(packages: Record<string, { version: string }>, filename = "package-lock.json") {
    write(join(app, filename), JSON.stringify({
      packages: { "": { dependencies }, ...packages },
    }));
  }

  const lockEntries = Object.fromEntries(Object.entries(locked).map(([name, version]) => [
    "node_modules/" + name, { version },
  ]));

  beforeEach(() => {
    scratch = mkdtempSync(join(tmpdir(), "maker-runtime-"));
    app = join(scratch, "app");
    const modules = join(app, "node_modules");
    write(join(app, "package.json"), JSON.stringify({ dependencies }));
    writeLock(lockEntries);
    for (const [name, version] of Object.entries(locked)) install(modules, name, version);
    write(join(modules, core, "dist/index.mjs"), coreSource);
    write(join(modules, core, "dist/style.css"), coreStyle);
  });

  afterEach(() => rmSync(scratch, { recursive: true, force: true }));

  it("reports the versions resolved inside the generated app and the Core digest", () => {
    expect(verifyInstalledRuntime(app, digest)).toEqual({
      versions: locked, coreDistSha256: digest, npmLockfile: "package-lock.json",
    });
  });

  it("accepts a generated install with only npm-shrinkwrap.json", () => {
    rmSync(join(app, "package-lock.json"));
    writeLock(lockEntries, "npm-shrinkwrap.json");
    expect(verifyInstalledRuntime(app, digest).npmLockfile).toBe("npm-shrinkwrap.json");
  });

  it("checks the preferred lock when both lockfiles exist", () => {
    write(join(app, "package-lock.json"), "{");
    writeLock(lockEntries, "npm-shrinkwrap.json");
    expect(verifyInstalledRuntime(app, digest).npmLockfile).toBe("npm-shrinkwrap.json");
  });

  it("rejects a preferred lock whose React version differs from the installed package", () => {
    writeLock({
      ...lockEntries,
      "node_modules/react": { version: "19.3.1" },
    }, "npm-shrinkwrap.json");
    expect(() => verifyInstalledRuntime(app, digest)).toThrow("react installed version differs from the lock");
  });

  it("requires a lockfile from the generated installation", () => {
    rmSync(join(app, "package-lock.json"));
    expect(() => verifyInstalledRuntime(app, digest)).toThrow("ENOENT");
  });

  it("observes the same priority in an offline npm ci", () => {
    const probe = join(scratch, "npm-probe");
    const manifest = { name: "lock-precedence", version: "1.0.0" };
    write(join(probe, "package.json"), JSON.stringify(manifest));
    write(join(probe, "package-lock.json"), "{");
    write(join(probe, "npm-shrinkwrap.json"), JSON.stringify({
      ...manifest, lockfileVersion: 3, packages: { "": manifest },
    }));
    const install = () => spawnSync("npm", [
      "ci", "--offline", "--ignore-scripts", "--no-audit", "--no-fund",
    ], { cwd: probe, encoding: "utf8", shell: process.platform === "win32", timeout: 10_000 });
    const preferred = install();
    expect(preferred.status, preferred.stderr).toBe(0);
    rmSync(join(probe, "npm-shrinkwrap.json"));
    const remaining = install();
    expect(remaining.error).toBeUndefined();
    expect(remaining.status).not.toBe(0);
  }, 25_000);

  it("rejects a root React declaration that differs from the lock", () => {
    write(join(app, "package.json"), JSON.stringify({ dependencies: { ...dependencies, react: "19.3.1" } }));
    expect(() => verifyInstalledRuntime(app, digest)).toThrow("react manifest pin differs from the lock");
  });

  it("rejects React from the Maker authoring install in place of the generated app pin", () => {
    install(join(app, "node_modules"), "react", "19.3.1");
    expect(() => verifyInstalledRuntime(app, digest)).toThrow("react installed version differs from the lock");
  });

  it("rejects a second React resolution by React DOM even with the same version", () => {
    const nested = "node_modules/react-dom/node_modules/react";
    install(join(app, dirname(nested)), "react", dependencies.react);
    writeLock({ ...lockEntries, [nested]: { version: dependencies.react } });
    expect(() => verifyInstalledRuntime(app, digest)).toThrow("React DOM uses a separate React install");
  });

  it("rejects a package reached by stepping into a parent workspace", () => {
    rmSync(join(app, "node_modules/next"), { recursive: true });
    install(join(scratch, "node_modules"), "next", dependencies.next);
    expect(() => verifyInstalledRuntime(app, digest)).toThrow("next resolved outside the application install");
  });

  it("rejects a symlink to an authoring workspace with matching pins", () => {
    const modules = join(app, "node_modules");
    const otherModules = join(scratch, "authoring", "node_modules");
    rmSync(join(modules, "next"), { recursive: true });
    install(otherModules, "next", dependencies.next);
    symlinkSync(join(otherModules, "next"), join(modules, "next"), "dir");
    expect(() => verifyInstalledRuntime(app, digest)).toThrow("next resolved outside the application install");
  });

  it("rejects a Core stylesheet replaced under the same package version", () => {
    write(join(app, "node_modules", core, "dist/style.css"), ".bpm-metric { display: none; }");
    expect(() => verifyInstalledRuntime(app, digest)).toThrow("Core dist bytes differ from the expected build");
  });
});
