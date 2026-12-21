import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

/**
 * Protocole pre-enregistre du lot 71.
 *
 * Ces cas sont figes avant l'implementation. Ils verifient uniquement le
 * contrat d'identite d'une publication npm manuelle : version demandee,
 * version verrouillee et commit effectivement relu. Ils ne publient rien et
 * ne contactent pas npm.
 */
const SCRIPT = resolve("scripts/verify-npm-core-release.mjs");
const EXPECTED_COMMIT = "1111111111111111111111111111111111111111";
const OTHER_COMMIT = "2222222222222222222222222222222222222222";
const roots: string[] = [];

function fixture({ manifest = "0.4.4", lock = manifest } = {}) {
  const root = mkdtempSync(join(tmpdir(), "modular-npm-release-"));
  roots.push(root);
  mkdirSync(join(root, "packages/core"), { recursive: true });
  writeFileSync(
    join(root, "packages/core/package.json"),
    JSON.stringify({ name: "@blueprint-modular/core", version: manifest }),
  );
  writeFileSync(
    join(root, "packages/core/package-lock.json"),
    JSON.stringify({
      name: "@blueprint-modular/core",
      version: lock,
      lockfileVersion: 3,
      packages: { "": { name: "@blueprint-modular/core", version: lock } },
    }),
  );
  return root;
}

function run(root: string, version: string, sourceCommit = EXPECTED_COMMIT, actualCommit = EXPECTED_COMMIT) {
  return spawnSync(process.execPath, [SCRIPT, "--root", root, version, sourceCommit, actualCommit], {
    encoding: "utf8",
  });
}

afterEach(() => {
  while (roots.length) rmSync(roots.pop()!, { recursive: true, force: true });
});

describe("npm release identity", () => {
  it("accepte exactement la version et le commit relus", () => {
    const result = run(fixture(), "0.4.4");
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain("@blueprint-modular/core@0.4.4");
    expect(result.stdout).toContain(EXPECTED_COMMIT);
  });

  it("refuse une version demandee differente du manifeste", () => {
    const result = run(fixture(), "0.4.5");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("version demandee 0.4.5 != manifeste 0.4.4");
  });

  it("refuse une intention de version vide", () => {
    const result = run(fixture(), "");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("version attendue requise");
  });

  it("refuse un package-lock desynchronise", () => {
    const result = run(fixture({ lock: "0.4.3" }), "0.4.4");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("package-lock.json");
  });

  it("refuse un checkout different du commit autorise", () => {
    const result = run(fixture(), "0.4.4", EXPECTED_COMMIT, OTHER_COMMIT);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain(`commit demande ${EXPECTED_COMMIT} != checkout ${OTHER_COMMIT}`);
  });
});

describe("manual npm workflow wiring", () => {
  const workflow = resolve(".github/workflows/publish-core.yml");
  const requiredFragments = [
    "version:",
    "source_commit:",
    "required: true",
    "ref: ${{ inputs.source_commit }}",
    "fetch-depth: 0",
    "verify-npm-core-release.mjs",
    "git merge-base --is-ancestor",
  ];

  it.each(requiredFragments)("contient le verrou %s", fragment => {
    const text = execFileSync("cat", [workflow], { encoding: "utf8" });
    expect(text).toContain(fragment);
  });
});
