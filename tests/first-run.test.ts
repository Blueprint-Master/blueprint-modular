import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Metric } from "@/components/bpm/Metric";
import { MetricRow } from "@/components/bpm/MetricRow";

const root = path.resolve(__dirname, "..");
const sales = path.join(root, "examples/sales");
const data = JSON.parse(readFileSync(path.join(sales, "data.json"), "utf8"));
const total = data.orders.reduce((sum: number, o: { amount: number }) => sum + o.amount, 0);

/** What a newcomer runs first. Each failure here was met with the published packages. */
describe("premier essai", () => {
  it("metricRow sépare les métriques passées dans un fragment, comme dans son exemple", () => {
    const row = (children: React.ReactNode) => renderToStaticMarkup(createElement(MetricRow, null, children)).match(/min-width:180px/g)?.length;
    const pair = [createElement(Metric, { key: 1, label: "A", value: 1 }), createElement(Metric, { key: 2, label: "B", value: 2 })];
    expect(row(createElement(Fragment, null, ...pair))).toBe(2);
    expect(row(pair)).toBe(2);
  });

  it("l'exemple Python s'exécute et donne les mêmes chiffres", () => {
    const code = "import json,runpy,bpm; runpy.run_path('examples/sales/python/app.py'); print(json.dumps(bpm.get_current_nodes()))";
    const nodes = JSON.parse(execFileSync("python3", ["-c", code], { cwd: root, encoding: "utf8" }));
    expect(nodes.map((n: { type: string }) => n.type)).toEqual(["page_config", "title", "metrics_row", "lineChart", "table"]);
    expect(nodes[2].props.metrics[0].props.value).toBe(total);
  });

  it("la page Python montre l'erreur du script, pas un code", () => {
    const code = "import bpm; bpm.line_chart([{'x': 'Jul', 'y': 1}])";
    expect(() => execFileSync("python3", ["-c", code], { cwd: root, stdio: "pipe" })).toThrow(/YYYY-MM-DD date, got 'Jul'/);
    expect(readFileSync(path.join(root, "bpm/frontend/src/App.tsx"), "utf8")).toContain("data.error");
  });
});
