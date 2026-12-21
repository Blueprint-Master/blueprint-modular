import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const workflow = readFileSync(".github/workflows/gate.yml", "utf8");
const pullRequest = workflow.match(/\n  pull_request:\s*\n([\s\S]*?)(?=\n  [a-zA-Z_]+:|\n\njobs:)/);

describe("convergence gate — pull requests empilées", () => {
  it("reste déclenchée par toute pull request, quelle que soit sa branche de base", () => {
    expect(pullRequest).not.toBeNull();
    expect(pullRequest?.[1]).not.toMatch(/^\s+branches:/m);
  });

  it("conserve le déclenchement manuel pour une révision explicitement choisie", () => {
    expect(workflow).toMatch(/^  workflow_dispatch:/m);
  });

  it("conserve la qualification d'installation des 32 modules", () => {
    expect(workflow).toContain("uses: ./.github/workflows/modules-install.yml");
  });

  it("ne déclenche pas la gate sur chaque push de branche", () => {
    expect(workflow).not.toMatch(/^  push:/m);
  });
});
