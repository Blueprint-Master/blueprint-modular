import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

/**
 * Protocole pre-enregistre du lot 72.
 *
 * Une release npm ne doit pas recalculer les dependances apres la revue du
 * package-lock. Le test ne publie rien et le cas d'execution n'a aucune
 * dependance, donc aucun acces registre n'est requis.
 */
const roots: string[] = [];

afterEach(() => {
  while (roots.length) rmSync(roots.pop()!, { recursive: true, force: true });
});

describe("npm release locked install", () => {
  it("prepare Core avec npm ci et non npm install", () => {
    const root = JSON.parse(readFileSync(resolve("package.json"), "utf8"));
    expect(root.scripts["publish:core"]).toBe(
      "cd packages/core && npm ci --no-audit --no-fund && npm run build && npm publish --access public",
    );
  });

  it("npm ci preserve octet pour octet un verrou minimal", () => {
    const directory = mkdtempSync(join(tmpdir(), "modular-npm-ci-"));
    roots.push(directory);
    writeFileSync(
      join(directory, "package.json"),
      JSON.stringify({ name: "locked-release-fixture", version: "1.0.0", private: true }) + "\n",
    );
    const lock =
      JSON.stringify(
        {
          name: "locked-release-fixture",
          version: "1.0.0",
          lockfileVersion: 3,
          requires: true,
          packages: { "": { name: "locked-release-fixture", version: "1.0.0" } },
        },
        null,
        2,
      ) + "\n";
    const lockPath = join(directory, "package-lock.json");
    writeFileSync(lockPath, lock);

    execFileSync(process.platform === "win32" ? "npm.cmd" : "npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"], {
      cwd: directory,
      stdio: "pipe",
    });

    expect(readFileSync(lockPath, "utf8")).toBe(lock);
  });
});
