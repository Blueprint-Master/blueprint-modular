/** Compare a finite measure with a directional scalar target, or abstain.
 * Anomaly limits and severity scales belong to the caller's domain.
 */

/** Point d'une trajectoire v(t). `t` accepte timestamp numérique ou Date. */
export interface TrajectoryPoint {
  t: number | Date;
  v: number;
}

/** Valeur interprétable : scalaire ou trajectoire v(t). */
export type InterpretValue = number | TrajectoryPoint[];

/** Sens d'amélioration : la valeur doit-elle monter ou descendre ? */
export type InterpretDirection = "higher_is_better" | "lower_is_better";

/** Contexte de jugement fourni par l'appelant. */
export interface InterpretContext {
  /** Repère contre lequel la valeur est jugée (cible, seuil, budget…). */
  reference: number;
  /** Orientation : higher_is_better (CA, uptime) ou lower_is_better (coût, latence). */
  direction: InterpretDirection;
  /** Échantillon facultatif vérifié, sans inférence de seuil. */
  comparisonFrame?: number[];
  /** Inclusive limits supplied by the caller. A sample alone defines no anomaly policy. */
  normalRange?: readonly [number, number];
  /** Adverse distance in the original unit corresponding to maximum severity. */
  severeGap?: number;
  /** Supply both measures together. No automatic unit or period conversion. */
  measures?: {
    observed: MeasureBasis;
    target: MeasureBasis;
  };
  /**
   * Tolérance relative de la zone neutre autour du repère (défaut 0.02 = ±2 %).
   * En dessous de cet écart relatif, le niveau est jugé "neutral".
   */
  neutralBand?: number;
}

export interface MeasureBasis {
  unit: string;
  period: string;
  source: string;
  quality: "verified" | "unverified";
}

type Reason = "value" | "trajectory" | "timestamp" | "reference" | "direction" |
  "interval" | "band" | "unit" | "period" | "source" | "quality" | "frame" | "policy" | "overflow";

export type LevelStatus = "favorable" | "neutral" | "unfavorable";
export type TrendStatus = "improving" | "flat" | "worsening";
export type AnomalyStatus = "normal" | "abnormal";

/** Jugement porté sur la valeur. */
export type Judgment = {
  reason?: never;
  level: { gap: number; difference: number; status: LevelStatus };
  trend?: { slope: number; status: TrendStatus };
  anomaly?: { status: AnomalyStatus };
  severity: number | null;
  current: number;
} | {
  reason: Reason;
  level: { gap: null; difference: null; status: "abstain" };
  current: null;
  severity: null;
  trend?: never;
  anomaly?: never;
};

function abstain(reason: Reason): Judgment {
  return { reason, level: { status: "abstain", gap: null, difference: null }, current: null, severity: null };
}

function checkBasis(pair: InterpretContext["measures"]): Reason | undefined {
  if (pair === undefined) return;
  const a = pair?.observed, b = pair?.target;
  for (const key of ["unit", "period", "source"] as const) {
    for (const m of [a, b]) {
      if (typeof m?.[key] !== "string" || !m[key].trim()) return key;
    }
  }
  if (a.quality !== "verified" || b.quality !== "verified") return "quality";
  if (a.unit !== b.unit) return "unit";
  if (a.period !== b.period) return "period";
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function toMs(t: number | Date): number {
  return t instanceof Date ? t.getTime() : t;
}

/** Validate before selecting the latest point, even when no target is supplied. */
export function trajectoryIssue(value: readonly TrajectoryPoint[]): Reason | undefined {
  if (!value.length) return "trajectory";
  const seen = new Set<number>();
  for (const point of value) {
    if (!point || !Number.isFinite(point.v)) return "value";
    const time = toMs(point.t);
    if (!Number.isFinite(time) || Math.abs(time) > 8.64e15 || seen.has(time)) return "timestamp";
    seen.add(time);
  }
}

/** Pente par moindres carrés de v sur t (t normalisé pour la stabilité numérique). */
function leastSquaresSlope(points: TrajectoryPoint[]): number {
  const n = points.length;
  const t0 = toMs(points[0].t);
  const span = toMs(points[n - 1].t) - t0 || 1;
  let sx = 0,
    sy = 0,
    sxx = 0,
    sxy = 0;
  for (const p of points) {
    const x = (toMs(p.t) - t0) / span; // t ∈ [0, 1]
    sx += x;
    // A vertical translation leaves the slope unchanged. Remove the common
    // offset before accumulation so large balances cannot invent a trend.
    const y = p.v - points[0].v;
    sy += y;
    sxx += x * x;
    sxy += x * y;
  }
  const denom = n * sxx - sx * sx;
  if (denom === 0) return 0;
  return (n * sxy - sx * sy) / denom;
}

/** No imputation, coercion or dropping observations. Numeric t values are milliseconds. */
export function interpret(value: InterpretValue, context: InterpretContext): Judgment {
  if (!context) return abstain("reference");
  const { reference, direction, comparisonFrame, normalRange, severeGap } = context;
  if (Array.isArray(reference)) return abstain("interval");
  if (!Number.isFinite(reference)) return abstain("reference");
  if (direction !== "higher_is_better" && direction !== "lower_is_better") return abstain("direction");
  const reason = checkBasis(context.measures);
  if (reason) return abstain(reason);
  if (comparisonFrame !== undefined && (!Array.isArray(comparisonFrame) ||
      !Array.from(comparisonFrame).every(Number.isFinite))) return abstain("frame");
  if (normalRange !== undefined && (!Array.isArray(normalRange) || normalRange.length !== 2 ||
      !Number.isFinite(normalRange[0]) || !Number.isFinite(normalRange[1]) ||
      normalRange[0] > normalRange[1])) return abstain("policy");
  if (severeGap !== undefined && (!Number.isFinite(severeGap) || severeGap <= 0)) return abstain("policy");
  const neutralBand = context.neutralBand === undefined ? 0.02 : context.neutralBand;
  if (!Number.isFinite(neutralBand) || neutralBand < 0) return abstain("band");
  const sign = direction === "higher_is_better" ? 1 : -1;
  let trajectory: TrajectoryPoint[] | undefined;
  let current: number;
  if (Array.isArray(value)) {
    const issue = trajectoryIssue(value);
    if (issue) return abstain(issue);
    trajectory = value.slice().sort((a,b) => toMs(a.t) - toMs(b.t));
    current = trajectory[trajectory.length - 1].v;
  } else {
    if (!Number.isFinite(value)) return abstain("value");
    current = value;
  }

  // ── Niveau : écart au repère, orienté ────────────────────────────────────
  // Only zero lacks a relative scale. Keep the previous one-unit basis there.
  const scale = reference === 0 ? 1 : Math.abs(reference);
  const tolerance = neutralBand * scale;
  // Subtracting decimal inputs can shift a boundary by a floating-point
  // rounding error. Keep zero and bands below the reference resolution strict.
  const resolution = Math.abs(reference) * Number.EPSILON;
  const limit = tolerance < resolution ? tolerance : tolerance + resolution;
  const difference = current - reference;
  if (!Number.isFinite(limit) || !Number.isFinite(difference)) return abstain("overflow");
  const gap = sign * difference;
  const levelStatus: LevelStatus =
    Math.abs(difference) <= limit ? "neutral" : gap > 0 ? "favorable" : "unfavorable";

  const judgment: Judgment = {
    level: { gap, difference, status: levelStatus },
    severity: severeGap === undefined ? null : levelStatus === "unfavorable" ? clamp01(-gap / severeGap) : 0,
    current,
  };

  // ── Tendance : pente orientée (si trajectoire) ───────────────────────────
  if (trajectory && trajectory.length >= 2) {
    const slope = leastSquaresSlope(trajectory);
    if (!Number.isFinite(slope)) return abstain("overflow");
    const orientedSlope = sign * slope;
    // Zone plate : pente relative au repère sous la bande neutre.
    const trendStatus: TrendStatus =
      Math.abs(slope) <= limit ? "flat" : orientedSlope > 0 ? "improving" : "worsening";
    judgment.trend = { slope, status: trendStatus };
  }

  if (normalRange) {
    const [min, max] = normalRange;
    judgment.anomaly = { status: current < min || current > max ? "abnormal" : "normal" };
  }
  return judgment;
}

/**
 * Valeur courante d'une InterpretValue : le scalaire lui-même, ou le dernier
 * point (trié par t) d'une trajectoire. NaN si trajectoire vide.
 * Utile aux instruments pour AFFICHER la valeur même sans context.
 */
export function lastValue(value: InterpretValue): number {
  if (!Array.isArray(value)) return value;
  if (value.length === 0) return NaN;
  let best = value[0];
  for (const p of value) {
    if (toMs(p.t) >= toMs(best.t)) best = p;
  }
  return best.v;
}

// ─────────────────────────────────────────────────────────────────────────────
// Aides visuelles partagées (pures) — pour que chaque instrument révèle le
// jugement avec les mêmes conventions (couleur, symbole, libellé).
// ─────────────────────────────────────────────────────────────────────────────

/** Couleur CSS (design tokens bpm) associée au statut de niveau. */
export function judgmentColor(j: Judgment): string {
  if (j.level.status === "favorable") return "var(--bpm-success, #16a34a)";
  if (j.level.status === "unfavorable") return "var(--bpm-error, #dc2626)";
  return "var(--bpm-text-secondary, #6b7280)";
}

/** Flèche de tendance : ↗ improving, → flat, ↘ worsening (ou "" sans tendance). */
export function trendArrow(j: Judgment): string {
  if (!j.trend) return "";
  return j.trend.status === "improving" ? "↗" : j.trend.status === "worsening" ? "↘" : "→";
}

/** Libellé court du jugement, ex. "▲ +12 vs repère · tendance ↘ · anomalie". */
export function judgmentLabel(j: Judgment, opts: { locale?: string; unit?: string; language?: "fr" | "en"; referenceKind?: "reference" | "target" } = {}): string {
  if (j.level.status === "abstain") {
    const english = opts.language ? opts.language === "en" : opts.locale?.startsWith("en");
    return english ? "Comparison unavailable" : "Comparaison indisponible";
  }
  const arrow = j.level.status === "favorable" ? "▲" : j.level.status === "unfavorable" ? "▼" : "•";
  const gapAbs = Math.abs(j.level.gap);
  // Même écriture que la valeur affichée : séparateurs et virgule de la locale, deux
  // décimales au plus, jamais d'arrondi à l'entier (« +1235 » sous « +1 234,5 € » donnait
  // deux chiffres pour le même écart). L'unité d'écart (« pt », « € ») suit si fournie.
  // Keep the usual two-decimal display unless it would erase a nonzero gap.
  // Scientific notation keeps very small accepted values legible.
  const format: Intl.NumberFormatOptions = gapAbs > 0 && gapAbs < 0.005
    ? { maximumSignificantDigits: 3, notation: gapAbs < 1e-6 ? "scientific" : "standard" }
    : { maximumFractionDigits: 2 };
  const gapStr = gapAbs.toLocaleString(opts.locale ?? "fr-FR", format);

  const unit = opts.unit ? `\u00a0${opts.unit}` : "";
  const difference = j.level.difference;
  // Formatting metadata alone does not set the language of an exported report.
  const en = opts.language === "en";
  const basis = opts.referenceKind === "target"
    ? (en ? "target" : "cible")
    : (en ? "reference" : "repère");
  const parts = [`${arrow} ${difference >= 0 ? "+" : "−"}${gapStr}${unit} vs ${basis}`];
  if (j.trend) parts.push(`${en ? "trend" : "tendance"} ${trendArrow(j)}`);
  if (j.anomaly?.status === "abnormal") parts.push(en ? "anomaly" : "anomalie");
  return parts.join(" · ");
}
