import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { bpm, type InterpretContext } from "../src/index";

const context = { reference: 10, direction: "higher_is_better" } as const;
const basis = { unit: "kWh", source: "fixture", period: "day", quality: "verified" } as const;
const incompatible = { ...context, measures: { observed: basis, target: { ...basis, unit: "Wh" } } };
const path = (svg: string) => /<path d="([^"]+)"/.exec(svg)?.[1];
const chart = (x: (number | string)[], comparison?: InterpretContext) =>
  renderToStaticMarkup(bpm.lineChart({
    data: x.map((value, i) => ({ x: value, y: [12, 8, 13][i] })),
    context: comparison,
  }));
const arrivalPath = "M390,46L10,190L200,10";

describe("Order of line chart observations", () => {
  it.each([
    ["civil dates", ["2026-12-03", "2026-12-01", "2026-12-02"]],
    ["numeric timestamps", [3, 1, 2]],
    ["numeric strings", ["3", "1", "2"]],
  ] as const)("uses the same trajectory for the plotted line and comparison on %s", (_, x) => {
    const data = x.map((t, i) => Object.freeze({ x: t, y: [12, 8, 13][i] }));
    Object.freeze(data);
    const render = (points: typeof data) =>
      renderToStaticMarkup(bpm.lineChart({ data: points, context }));
    const unordered = render(data);
    expect(unordered).toContain('data-judgment="favorable"');
    expect(unordered).toContain("+2 vs repère");
    expect(path(unordered)).toBe("M10,190L200,10L390,46");
    expect(unordered).toBe(render([data[1], data[2], data[0]]));
  });

  it("keeps arrival order for the same points with no comparison", () => {
    const html = chart([3, 1, 2]);
    expect(path(html)).toBe(arrivalPath);
    expect(html).not.toContain("data-judgment");
  });

  it("keeps arrival order when comparison abstains on incompatible units", () => {
    const html = chart([3, 1, 2], incompatible);
    expect(path(html)).toBe(arrivalPath);
    expect(html).toContain('data-judgment="abstain"');
    expect(html).not.toContain("<line ");
  });

  it("preserves repeated timestamps without suggesting a successful comparison", () => {
    const html = chart([3, 1, 1], context);
    expect(path(html)).toBe("M390,46L10,190L10,10");
    expect(html).toContain('data-judgment="abstain"');
    expect(html).not.toContain("<line ");
  });

  it("keeps ordinal labels in their supplied order", () => {
    const html = chart(["end", "start", "middle"], context);
    expect(path(html)).toBe("M10,46L200,190L390,10");
    expect(html).toContain('data-judgment="abstain"');
  });
});
