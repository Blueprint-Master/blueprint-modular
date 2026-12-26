import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { bpm } from "../src/index";

const pair = { unit: "items", period: "day", source: "fixture", quality: "verified" } as const;
const context = { reference: 80, direction: "higher_is_better" } as const;
const incompatible = { ...context, measures: { observed: pair, target: { ...pair, period: "month" } } };
const latestFirst = [{ t: 2000, v: 72 }, { t: 1000, v: 20 }];

describe("Progress observations and comparison", () => {
  it("keeps the most recent observation when its target is incompatible", () => {
    const raw = renderToStaticMarkup(bpm.progress({ value: 72, max: 100, context: incompatible }));
    const history = renderToStaticMarkup(bpm.progress({ value: latestFirst, max: 100, context: incompatible }));
    expect(history).toBe(raw);
    expect(history).toContain('aria-valuenow="72"');
    expect(history).toContain("72 %");
    expect(history).toContain('data-judgment="abstain"');
    expect(history).toContain("Comparaison indisponible");
    expect(history).not.toContain("vs repère");
  });

  it("can show a finite observation alone when a trend would overflow", () => {
    const huge = [{ t: 0, v: 1e308 }, { t: 1, v: 1e308 }];
    const markup = renderToStaticMarkup(bpm.progress({ value: huge, max: 1.7e308 }));
    expect(markup).toContain('aria-valuenow="1e+308"');
    expect(markup).toContain("59 %");
    expect(markup).not.toContain("data-judgment");
  });

  it("keeps a valid comparison and its latest finite value", () => {
    const markup = renderToStaticMarkup(bpm.progress({ value: latestFirst, max: 100, context }));
    expect(markup).toContain('aria-valuenow="72"');
    expect(markup).toContain('data-judgment="unfavorable"');
    expect(markup).toContain("vs repère");
  });

  const invalidCases = {
    empty: [],
    duplicate: [{ t: 1000, v: 20 }, { t: 1000, v: 72 }],
    date: [{ t: new Date(NaN), v: 20 }, { t: 2000, v: 72 }],
    reading: [{ t: 1000, v: Infinity }, { t: 2000, v: 72 }],
    range: [{ t: 2000, v: 120 }],
  };
  for (const [label, value] of Object.entries(invalidCases)) {
    it(`does not display an invalid trajectory (${label}) despite a refused comparison`, () => {
      const markup = renderToStaticMarkup(bpm.progress({ value, max: 100, context: incompatible }));
      expect(markup).toContain("Progression indisponible");
      expect(markup).not.toContain("aria-valuenow");
      expect(markup).not.toContain("bpm-progress-fill");
    });
  }
});
