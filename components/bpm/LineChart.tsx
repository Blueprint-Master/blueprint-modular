"use client";

import { useBpmLocale } from "./i18n";
import React, { useMemo } from "react";
import {
  interpret,
  judgmentColor,
  judgmentLabel,
  type InterpretContext,
} from "./interpret";

/**
 * @component bpm.lineChart
 * @description Graphique en ligne SVG simple et responsive pour afficher une série de données.
 * @example
 * bpm.lineChart({ data: [{ x: 0, y: 10 }, { x: 1, y: 25 }], color: "#3b82f6" })
 *
 * @param {object} props
 * @param {LineChartDatum[]} props.data - Tableau de points { x, y }. Obligatoire.
 * @param {number} [props.width=400] - Largeur du SVG. Optionnel.
 * @param {number} [props.height=200] - Hauteur du SVG. Optionnel.
 * @param {string} [props.color="var(--bpm-accent)"] - Couleur de la ligne. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {InterpretContext} [props.context] - Contexte de jugement : ligne de repère pointillée, couleur de série jugée, aria-label descriptif. Optionnel.
 *
 * @associated bpm.areaChart, bpm.barChart, bpm.scatterChart
 * @parent bpm.card, bpm.grid, bpm.tableauxDeBord
 * @forbidden Catégories discrètes — utiliser bpm.barChart
 */
export interface LineChartDatum {
  x: number | string;
  y: number;
}/**
 * @component bpm.lineChart
 * @description Graphique en courbes.
 */
export interface LineChartProps {
  data: LineChartDatum[];
  width?: number;
  height?: number;
  color?: string;
  className?: string;
  /** Contexte de jugement { reference, direction, comparisonFrame? } : la série (lue comme trajectoire v(t), t = x) est jugée par interpret — repère tracé en pointillé, couleur de ligne selon le verdict, aria-label. Additif : sans context, rendu inchangé. */
  context?: InterpretContext;
}

function unitPosition(value: number, min: number, max: number): number {
  if (min === max) return 0;
  const span = max - min;
  // A finite pair can span more than Number.MAX_VALUE. Halving preserves the ratio.
  if (!Number.isFinite(span)) return (value / 2 - min / 2) / (max / 2 - min / 2);
  return (value - min) / span;
}

export function LineChart(p: LineChartProps) {
  const locale = useBpmLocale();
  const { data, width = 400, height = 200, color = "var(--bpm-accent)", className = "", context } = p;
  const xs = useMemo(() => Array.from(data, (d,i) => {
    if (typeof d?.x === "number") return d.x;
    if (typeof d?.x !== "string" || !d.x.trim()) return NaN;
    if (/^\d{4}-\d{2}-\d{2}$/.test(d.x)) {
      const ms = Date.parse(d.x);
      return Number.isFinite(ms) && new Date(ms).toISOString().slice(0,10) === d.x.slice(0,10) ? ms : NaN;
    }
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(d.x)) return Number(d.x);
    // Ordinal labels can be plotted, but supply no reliable time axis for a verdict.
    return i;
  }), [data]);
  const invalid = xs.some((x,i) => !Number.isFinite(x) || !Number.isFinite(data[i]?.y));
  const judgment = useMemo(() => {
    if (!context) return null;
    const dates = data.every(d => typeof d?.x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.x));
    const numbers = data.every(d => typeof d?.x === "number" ||
      (typeof d?.x === "string" && /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(d.x)));
    return interpret(xs.map((t,i) => ({t: dates || numbers ? t : NaN, v:data[i]?.y})), context);
  }, [xs,data,context]);
  const geom = useMemo(() => {
    if (!data.length || invalid) return { path: "", refY: null as number | null };
    const ys = data.map((d) => d.y);
    let minX = xs[0], maxX = xs[0];
    let minY = ys[0], maxY = ys[0];
    for (let i = 1; i < data.length; i++) {
      minX = Math.min(minX, xs[i]);
      maxX = Math.max(maxX, xs[i]);
      minY = Math.min(minY, ys[i]);
      maxY = Math.max(maxY, ys[i]);
    }
    const reference = judgment && judgment.level.status !== "abstain" ? context?.reference : undefined;
    const order = xs.map((_, i) => i);
    if (reference !== undefined) {
      // Draw the same chronological trajectory that interpret uses for a verdict.
      order.sort((a, b) => xs[a] - xs[b]);
      minY = Math.min(minY, reference);
      maxY = Math.max(maxY, reference);
    }
    const pad = 10;
    const w = width - pad * 2;
    const h = height - pad * 2;
    const xScale = (v: number) => pad + unitPosition(v, minX, maxX) * w;
    const yScale = (v: number) => height - pad - unitPosition(v, minY, maxY) * h;
    return {
      path: "M" + order.map(i => xScale(xs[i]) + "," + yScale(ys[i])).join("L"),
      refY: reference !== undefined ? yScale(reference) : null,
    };
  }, [data, width, height, judgment, context, xs, invalid]);
  if (invalid || (context && !data.length)) return <div role="status" data-judgment="abstain">{locale === "en" ? "Series unavailable" : "Série indisponible"}</div>;
  if (!data.length) return <div className={"bpm-line-chart w-full max-w-full " + className} style={{ aspectRatio: `${width}/${height}`, maxWidth: width, background: "var(--bpm-bg-secondary)", borderRadius: "var(--bpm-radius)" }} />;
  const stroke = judgment ? judgmentColor(judgment) : color;
  const label = judgment ? judgmentLabel(judgment, { locale }) : undefined;
  const abstained = judgment?.level.status === "abstain";
  return (
    <div className="w-full max-w-full overflow-hidden" style={{ aspectRatio: abstained ? undefined : `${width}/${height}` }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={"bpm-line-chart " + className}
        style={{ width: "100%", height: "auto", overflow: "visible" }}
        preserveAspectRatio="xMidYMid meet"
        role={judgment ? "img" : undefined}
        aria-label={label}
        data-judgment={judgment ? judgment.level.status : undefined}
      >
        {geom.refY != null && (
          <line
            x1={10}
            y1={geom.refY}
            x2={width - 10}
            y2={geom.refY}
            stroke="var(--bpm-text-secondary)"
            strokeWidth={1}
            strokeDasharray="4 4"
            opacity={0.6}
          />
        )}
        <path d={geom.path} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {abstained && (
        <p aria-hidden="true" style={{
          color: "var(--bpm-text-secondary, currentColor)", fontSize: "0.875rem", margin: "0.25rem 0 0",
        }}>
          {label}
        </p>
      )}
    </div>
  );
}
