import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BarChart } from "@/components/bpm/BarChart";
import { LineChart, type LineChartDatum, type LineChartProps } from "@/components/bpm/LineChart";

const draw = (ys: (number | null)[], props: Partial<LineChartProps> = {}) => {
  const html = renderToStaticMarkup(createElement(LineChart, { data: ys.map((y, x) => ({ x, y })), ...props }));
  const path = html.match(/ d="([^"]*)"/)?.[1] ?? "";
  return { html, runs: path.split("M").filter(Boolean).map(r => r.split("L").length), dots: html.match(/<circle/g)?.length ?? 0 };
};

describe("bpm.lineChart, mesures manquantes", () => {
  it("interrompt la ligne au lieu de relier les voisins", () => {
    expect(draw([1, 2, null, 4, 5]).runs).toEqual([2, 2]);
    expect(draw([1, 2, 3]).runs).toEqual([3]);
  });

  it("montre une mesure isolée entre deux trous", () => {
    const { runs, dots } = draw([1, 2, null, 3, null, 4, 5]);
    expect(runs).toEqual([2, 2]);
    expect(dots).toBe(1);
  });

  it("garde la place d'une mesure absente au bord", () => {
    expect(draw([null, 2, 3, null], { width: 120, height: 60 }).html).toContain('d="M43.33333333333333,50L76.66666666666666,10"');
  });

  it("le dit aux lecteurs d'écran", () => {
    expect(draw([1, null, 3]).html).toContain("2 valeurs, 1 manquante, de 1 à 3");
  });

  it("s'abstient de juger une série incomplète, et de tracer une série vide", () => {
    const context = { reference: 2, direction: "higher_is_better" as const };
    expect(draw([1, 2, 3], { context }).html).toContain('data-judgment="favorable"');
    expect(draw([1, null, 3], { context }).html).toContain('data-judgment="abstain"');
    expect(draw([null, null]).html).toContain("Série indisponible");
  });

  it("refuse toujours une mesure fausse, et les autres graphiques une mesure absente", () => {
    expect(draw([1, NaN, 3]).html).toContain("Série indisponible");
    expect(draw([1, undefined as never, 3]).html).toContain("Série indisponible");
    const html = renderToStaticMarkup(createElement(BarChart, { data: [{ x: "a", y: null }] as never }));
    expect(html).not.toMatch(/NaN|Infinity/);
  });

  it("résume une longue série trouée sans effacer les trous", () => {
    const ys = Array.from({ length: 20000 }, (_, i) => (i >= 9000 && i < 11000 ? null : Math.sin(i / 50)));
    const { runs, html } = draw(ys);
    expect(runs).toHaveLength(2);
    expect(html).toContain("affichés sur 18000");
    expect(html).not.toMatch(/NaN|Infinity/);
  });

  it("type publié : null est admis", () => {
    const row: LineChartDatum = { x: "2026-07-01", y: null };
    expect(row.y).toBeNull();
  });
});
