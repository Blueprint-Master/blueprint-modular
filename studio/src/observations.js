export const rows = (s) =>
  s
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => l.split("|").map((v) => v.trim()));
// Fields are decimal strings, including when a project comes from the bridge.
export function number(s) {
  if (typeof s !== "string") return NaN;
  const text = s.trim().replace(",", ".");
  const match = /^[+-]?(\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.exec(text);
  if (!match) return NaN;
  const value = Number(text);
  // A nonzero significand can round to zero below the representable range.
  if (!Number.isFinite(value) || (value === 0 && /[1-9]/.test(match[1]))) return NaN;
  return value;
}

export function observationValue(text) {
  const scalar = number(text);
  if (Number.isFinite(scalar)) return scalar;
  if (typeof text !== "string" || !text.includes("|")) return null;
  const seen = new Set();
  const points = [];
  for (const row of rows(text)) {
    const [timestamp, decimal] = row;
    if (row.length !== 2 || !/^-?\d+$/.test(timestamp)) return null;
    const t = Number(timestamp), v = number(decimal);
    if (!Number.isSafeInteger(t) || Math.abs(t) > 8640000000000000 ||
        !Number.isFinite(v) || seen.has(t)) return null;
    seen.add(t);
    points.push({ t, v });
  }
  return points;
}

export function civilChartRows(rows) {
  const seen = new Set();
  for (const [date] of rows) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith("0000") || seen.has(date))
      return null;
    const time = Date.parse(date);
    if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== date)
      return null;
    seen.add(date);
  }
  return [...rows].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
}

export const comparisonBasisLabels = Object.freeze({
  referenceUnit: "Unité du repère",
  observedPeriod: "Période du relevé",
  referencePeriod: "Période du repère",
});
export const emptyComparisonBasis = Object.fromEntries(Object.keys(comparisonBasisLabels).map(k => [k, ""]));
export const progressComparisonFields = { direction: "none", comparisonTarget: "", unit: "", ...emptyComparisonBasis };
