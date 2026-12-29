import React from "react";
import { test, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { BpmI18nProvider } from "../../../components/bpm/i18n";
import { bpm } from "../src/bpm";

test("Judgments follow the interface language independently of number formatting", () => {
  const context = { reference: 4, direction: "higher_is_better" as const };
  const data = [{ x: 1, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 3 }];
  const reading = { value: 3, context };
  for (const locale of ["en", "fr"] as const) {
    const valueLocale = locale === "fr" ? "en-US" : "fr-FR";
    const render = (child: React.ReactNode) => renderToStaticMarkup(
      <BpmI18nProvider locale={locale}>{child}</BpmI18nProvider>
    );
    for (const element of [
      bpm.metric({ label: "Test", valueLocale, ...reading }),
      bpm.lineChart({ data, context }), bpm.barChart({ data, context }),
      bpm.areaChart({ data, context }), bpm.scatterChart({ data, context }),
      bpm.progress({ ...reading, max: 5 }), bpm.progressRing({ ...reading, max: 5 }),
      bpm.liveGauge({ ...reading, min: 0, max: 5 }),
    ]) {
      const html = render(element);
      expect(html).toContain(locale === "en" ? "vs reference" : "vs repère");
      expect(html).not.toContain(locale === "fr" ? "vs reference" : "vs repère");
    }
    const score = render(bpm.rating(reading));
    expect(score).toContain(locale === "en" ? "vs target" : "vs cible");
    expect(score).not.toContain(locale === "en" ? "vs cible" : "vs target");
    const invalid = render(bpm.metric({ label: "Test", valueLocale, value: NaN, context }));
    expect(invalid).toContain(locale === "en" ? "Comparison unavailable" : "Comparaison indisponible");
  }
});
