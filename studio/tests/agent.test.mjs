import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { bundle } from "../scripts/assets.mjs";
import { auditProduct } from "../src/engine.js";
test("MCP stdio · demande, inspection, plan, création, audit et refus", () => {
  const dir = mkdtempSync(join(tmpdir(), "modular-mcp-")),
    file = join(dir, "modular.mjs");
  try {
    writeFileSync(file, bundle("scripts/tool.mjs", "node"));
    const requests = [
      [
        "find_components",
        { query: "Question avant la réponse", target: "app" },
      ],
      ["describe_component", { name: "bpm.reviewCard" }],
      [
        "plan_screen",
        {
          target: "app",
          intents: ["Question avant la réponse", "Liste à cocher"],
        },
      ],
      [
        "compose_project",
        {
          target: "app",
          title: "Carnet",
          components: [
            {
              name: "bpm.reviewCard",
              fields: { title: "Question", body: "Réponse" },
            },
          ],
        },
      ],
      [
        "compose_project",
        {
          target: "app",
          title: "Carnet",
          components: [{ name: "bpm.skyMap" }],
        },
      ],
      ["find_components", { query: "test", target: "wrong" }],
      [
        "compose_project",
        {
          target: "site",
          title: "X",
          components: [{ name: "bpm.checklist" }],
          scripts: "alert",
        },
      ],
    ];
    const input =
      requests
        .map(([name, args], id) =>
          JSON.stringify({
            jsonrpc: "2.0",
            method: "tools/call",
            id,
            params: { name, arguments: args },
          }),
        )
        .join("\n") + "\n";
    const res = spawnSync(process.execPath, [file, "mcp"], {
      input,
      encoding: "utf8",
    });
    assert.equal(res.status, 0);
    const results = res.stdout
      .trim()
      .split("\n")
      .map((l) => JSON.parse(l).result);
    assert.equal(results.length, requests.length);
    const [find, info, plan, project, skyProject] = results
      .slice(0, 5)
      .map((r) => JSON.parse(r.content[0].text));
    assert.equal(find.candidates[0].name, info.name);
    assert.equal(info.name, "bpm.reviewCard");
    assert.equal(plan.components.length, 2);
    assert.equal(project.pages[0].blocks.at(-1).title, "Question");
    assert.deepEqual(auditProduct(project), []);
    assert.equal(skyProject.pages[0].blocks.at(-1).type, "ui_skyMap");
    assert.deepEqual(auditProduct(skyProject), []);
    for (const r of results.slice(5)) assert.equal(r.isError, true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
