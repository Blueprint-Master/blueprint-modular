"use client";

import { useBpmLocale } from "./i18n";
import { plotInput, unitPosition, scatterIndices } from "./plot-scale";
import React, { useMemo } from "react";
import {
  interpret,
  judgmentColor,
  judgmentLabel,
  type InterpretContext,
} from "./interpret";

/**
 * @component bpm.scatterChart
 * @description Graphique de dispersion (nuage de points) SVG simple et responsive.
 * @example
 * bpm.scatterChart({ data: [{ x: 1, y: 10 }, { x: 2, y: 25 }], color: "#3b82f6", radius: 5 })
 *
 * @param {object} props
 * @param {ScatterChartDatum[]} props.data - Points { x, y }. Obligatoire.
 * @param {number} [props.width=400] - Largeur du SVG. Optionnel.
 * @param {number} [props.height=200] - Hauteur du SVG. Optionnel.
 * @param {string} [props.color="var(--bpm-accent)"] - Couleur des points. Optionnel.
 * @param {number} [props.radius=4] - Rayon des cercles. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {InterpretContext} [props.context] - Contexte de jugement : points colorés par écart individuel, valeurs hors normalRange cerclées, repère pointillé, verdict global. Optionnel.
 *
 * @associated bpm.lineChart, bpm.areaChart, bpm.plotlyChart
 * @parent bpm.card, bpm.grid
 * @forbidden Évolution temporelle — utiliser bpm.lineChart
 */
export interface ScatterChartDatum {
  x: number;
  y: number;
}

/**
 * @component bpm.scatterChart
 * @description Graphique en nuage de points.
 */
export interface ScatterChartProps {
  data: ScatterChartDatum[];
  width?: number;
  height?: number;
  color?: string;
  radius?: number;
  className?: string;
  /** Contexte de jugement { reference, direction, comparisonFrame? } : chaque point est jugé (couleur par écart au repère ; hors normalRange cerclé), repère pointillé tracé, verdict global de la série en aria-label + data-judgment. Additif : sans context, rendu inchangé. */
  context?: InterpretContext;
}

export function ScatterChart({ data, width = 400, height = 200, color = "var(--bpm-accent)", radius = 4, className = "", context }: ScatterChartProps) {
  const locale = useBpmLocale();
  const source = useMemo(() => plotInput(data, true), [data]);
  const invalid = !source || !Number.isFinite(width) || !Number.isFinite(height) ||
    width <= 0 || height <= 0 || !Number.isFinite(radius) || radius < 0;
  const judgment = useMemo(() => {
    if (!context || !source || !data.length) return null;
    return interpret(data.map((d,i)=>({ t: source.ordered ? source.xs[i] : NaN, v:d.y })), context);
  }, [data, source, context]);
  const geom = useMemo(() => {
    if (invalid || !source || !data.length) return null;
    const {xs,minX,maxX} = source;
    const reference = judgment && judgment.level.status !== "abstain" ? context?.reference : undefined;
    const minY = Math.min(source.minY, reference ?? Infinity);
    const maxY = Math.max(source.maxY, reference ?? -Infinity);
    const pad = Math.min(20,width/4,height/4);
    const w=width-2*pad, h=height-2*pad;
    const x = (v:number) => pad + unitPosition(v,minX,maxX)*w;
    const y = (v:number) => height - pad - unitPosition(v,minY,maxY)*h;
    const refY = reference === undefined ? null : y(reference);
    const indices = scatterIndices(data,x,y,width,height);
    return { pad, refY, count:indices.length, points:indices.map(i => {
      const d=data[i], j=context ? interpret(d.y,context) : null;
      return { cx:x(d.x), cy:y(d.y), fill:j ? judgmentColor(j) : color,
        abnormal:j?.anomaly?.status==="abnormal" };
    }) };
  }, [data, width, height, judgment, context, color, source, invalid]);
  if (invalid || (context && !data.length)) return <div role="status" data-judgment="abstain">{locale === "en" ? "Series unavailable" : "Série indisponible"}</div>;
  const summary = source ? (locale === "en" ?
    data.length + " values, range " + source.minY + " to " + source.maxY :
    data.length + " valeurs, de " + source.minY.toLocaleString("fr-FR",{maximumSignificantDigits:17}) + " à " + source.maxY.toLocaleString("fr-FR",{maximumSignificantDigits:17})) : undefined;
  if (!geom) return <div className={"bpm-scatter-chart w-full max-w-full " + className} style={{ aspectRatio: `${width}/${height}`, maxWidth: width, background: "var(--bpm-bg-secondary)", borderRadius: "var(--bpm-radius)" }} />;
  return (
    <div className="w-full max-w-full overflow-hidden" style={{ aspectRatio: geom.count < data.length ? undefined : `${width}/${height}` }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={"bpm-scatter-chart " + className}
        style={{ width: "100%", height: "auto" }}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={judgment ? judgmentLabel(judgment, { locale, language: locale }) : summary}
        data-judgment={judgment ? judgment.level.status : undefined}
      >
        {geom.refY != null && (
          <line
            x1={geom.pad}
            y1={geom.refY}
            x2={width - geom.pad}
            y2={geom.refY}
            stroke="var(--bpm-text-secondary)"
            strokeWidth={1}
            strokeDasharray="4 4"
            opacity={0.6}
          />
        )}
        {geom.points.map((p, i) => (
          <circle
            key={i}
            cx={p.cx}
            cy={p.cy}
            r={p.abnormal ? radius + 2 : radius}
            fill={p.fill}
            stroke={p.abnormal ? "var(--bpm-text-primary)" : undefined}
            strokeWidth={p.abnormal ? 1.5 : undefined}
            data-abnormal={p.abnormal ? "true" : undefined}
          />
        ))}
      </svg>
      {geom.count < data.length && <small>{locale === "en" ?
        geom.count + " of " + data.length + " points shown" :
        geom.count + " points affichés sur " + data.length}</small>}
    </div>
  );
}
