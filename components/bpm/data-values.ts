import type { BpmLocale } from "./i18n";

// Never parse a numeric prefix. In particular a code "12 A" is not twelve.
// An optional % denotes points, as in the existing Table API.
const DECIMAL = /^[+-]?\d+(?:[.,]\d+)?(?:\s*%)?$/;
const GROUPED = /^[+-]?[1-9]\d{0,2}([ \u00a0\u202f])\d{3}(?:\1\d{3})*(?:,\d+)?(?:\s*%)?$/;
const SCIENTIFIC = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

/** Strict French decimal and machine number reader. Grouped text needs a numeric column. */
export function readMeasure(value: unknown, grouped: boolean, scientific = false): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value !== "string") return null;
  const text = value.trim().replace(/^−/, "-");
  if (!(DECIMAL.test(text) || (grouped && GROUPED.test(text)) || (scientific && SCIENTIFIC.test(text))))
    return null;
  const n = Number(text.replace(/[ \u00a0\u202f%]/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Improvement direction affects the verdict only. Keep the arithmetic sign in tooltips. */
export function measureTitle(difference: number, reference: number, locale: BpmLocale) {
  // Avoid spurious trailing digits in e.g. 10.1 - 10 without erasing tiny nonzero gaps.
  const delta = Number(difference.toPrecision(14));
  const signed = (delta >= 0 ? "+" : "") + delta;
  return locale === "en"
    ? `difference ${signed} vs reference ${reference}`
    : `écart ${signed} vs repère ${reference}`;
}

export type MeasureOperation = "sum" | "avg" | "min" | "max" | "count";

/** Constant space per bucket. Totals always use the source observations, not the means of groups. */
export class Measures {
  private n = 0;
  private sum = 0;
  private compensation = 0;
  private min = Infinity;
  private max = -Infinity;

  add(value: number) {
    this.n++;
    this.min = Math.min(this.min, value);
    this.max = Math.max(this.max, value);
    // Neumaier compensated summation keeps small entries between large opposite amounts.
    const next = this.sum + value;
    this.compensation +=
      Math.abs(this.sum) >= Math.abs(value) ? this.sum - next + value : value - next + this.sum;
    this.sum = next;
  }

  result(operation: MeasureOperation): number | null {
    if (operation === "count") return this.n;
    if (!this.n) return null;
    if (operation === "min") return this.min;
    if (operation === "max") return this.max;
    const total = this.sum + this.compensation;
    if (!Number.isFinite(total)) return null;
    return operation === "avg" ? total / this.n : total;
  }
}
