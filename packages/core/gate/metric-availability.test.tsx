import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Metric, type MetricProps } from "../../../components/bpm/Metric";

function render(value: MetricProps["value"], context?: MetricProps["context"]) {
  return renderToStaticMarkup(<Metric label="Test" value={value} delta="+17 %" context={context} />);
}

it("never displays a variation on a missing or ambiguous observation", () => {
  const values: MetricProps["value"][] = [
    NaN, Infinity, -Infinity, " ", "—", " — ", [], [{ t: new Date(NaN), v: 841 }],
    [{ t: 1, v: 842 }, { t: new Date(1), v: 843 }],
    [{ t: 8640000000000001, v: 844 }], [{ t: 1, v: NaN }],
  ];
  for (const value of values) {
    const html = render(value);
    expect(html).toContain('data-judgment="abstain"');
    expect(html).not.toMatch(/17 %|▲|▼|text-green|text-red|84[1-4]|NaN|Infinity/);
  }
});

it("does not contradict an abstention with an independent delta", () => {
  const html = render(4, { reference: NaN, direction: "higher_is_better" });
  expect(html).toContain("Comparaison indisponible");
  expect(html).not.toMatch(/17 %|▲|▼|text-green|text-red/);
});

it("keeps supplied variations for valid cards and uses the latest timestamp", () => {
  const series = [{ t: new Date(2), v: 72 }, { t: 1, v: 73 }];
  for (const value of [0, "3 heures", "-", "–", 3.5, series]) expect(render(value)).toContain("▲");
  expect(render(series)).toContain(">72<");
  expect(series[0].v).toBe(72);
});

const basis = { unit: "unités", period: "jour", source: "Fixture", quality: "verified" as const };
const comparable = {
  reference: 80,
  direction: "higher_is_better" as const,
  measures: { observed: basis, target: basis },
};
const periodMismatch = {
  ...comparable,
  measures: { observed: basis, target: { ...basis, period: "mois" } },
};
const unsortedHistory = [{ t: new Date(2000), v: 72 }, { t: 1000, v: 20 }];

it.each([
  ["périodes incompatibles", periodMismatch],
  ["repère non fini", { ...comparable, reference: NaN }],
] as const)("keeps the latest valid observation on abstention: %s", (_, context) => {
  const html = render(unsortedHistory, context);
  expect(html).toContain(">72<");
  expect(html).toContain('data-judgment="abstain"');
  expect(html).toContain('role="status"');
  expect(html).not.toMatch(/17 %|▲|▼|<svg|text-green|text-red/);
});

it.each([
  ["doublon hétérogène", [{ t: 1, v: 20 }, { t: new Date(1), v: 72 }]],
  ["valeur non finie plus ancienne", [{ t: 2, v: 72 }, { t: 1, v: Infinity }]],
  ["date invalide", [{ t: new Date(NaN), v: 72 }]],
] as const)("does not extract an observation from invalid history: %s", (_, history) => {
  const html = render([...history], periodMismatch);
  expect(html).toContain(">—<");
  expect(html).toContain('data-judgment="abstain"');
  expect(html).not.toMatch(/>72<|17 %|<svg/);
});

it("keeps a comparable observation, comparison and sparkline", () => {
  const html = render(unsortedHistory, comparable);
  expect(html).toContain(">72<");
  expect(html).toContain('data-judgment="unfavorable"');
  expect(html).toContain("<svg");
});

it("preserves the latest decimal of an unjudged series unless precision is set", () => {
  const value = [{ t: 2000, v: 72.25 }, { t: 1000, v: 20 }];
  expect(render(value)).toContain(">72,25<");
  expect(renderToStaticMarkup(<Metric label="Test" value={value} valueDecimals={1} />))
    .toContain(">72,3<");
});
