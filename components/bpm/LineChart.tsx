"use client";

import { useBpmLocale } from "./i18n";
import { plotInput, unitPosition, representatives } from "./plot-scale";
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

export function LineChart(p: LineChartProps) {
  const locale = useBpmLocale();
  const { data, width = 400, height = 200, color = "var(--bpm-accent)", className = "", context } = p;
  const source = useMemo(() => plotInput(data), [data]);
  const invalid = !source || !Number.isFinite(width) || !Number.isFinite(height) ||
    width <= 0 || height <= 0;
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
    const pad = Math.min(10,width/4,height/4);
    const w=width-2*pad, h=height-2*pad;
    const x = (v:number) => pad + unitPosition(v,minX,maxX)*w;
    const y = (v:number) => height - pad - unitPosition(v,minY,maxY)*h;
    const refY = reference === undefined ? null : y(reference);
    const order = reference === undefined ? undefined : xs.map((_,i)=>i).sort((a,b)=>xs[a]-xs[b]);
    const indices=representatives(data,w,order);
    const line="M"+indices.map(i=>x(xs[i])+","+y(data[i].y)).join("L");
    const point = data.length === 1 ? { cx: width/2, cy: refY === null ? height/2 : y(data[0].y) } : null;
    return { point, pad, refY, count:indices.length, path:line };
  }, [data, width, height, judgment, context, color, source, invalid]);
  if (invalid || (context && !data.length)) return <div role="status" data-judgment="abstain">{locale === "en" ? "Series unavailable" : "Série indisponible"}</div>;
  const summary = source ? (locale === "en" ?
    data.length + " values, range " + source.minY + " to " + source.maxY :
    data.length + " valeurs, de " + source.minY.toLocaleString("fr-FR",{maximumSignificantDigits:17}) + " à " + source.maxY.toLocaleString("fr-FR",{maximumSignificantDigits:17})) : undefined;
  if (!geom) return <div className={"bpm-line-chart w-full max-w-full " + className} style={{ aspectRatio: `${width}/${height}`, maxWidth: width, background: "var(--bpm-bg-secondary)", borderRadius: "var(--bpm-radius)" }} />;
  const stroke = judgment ? judgmentColor(judgment) : color;
  const label = judgment ? judgmentLabel(judgment, { locale, language: locale }) : summary;
  const abstained = judgment?.level.status === "abstain";
  return (
    <div className="w-full max-w-full overflow-hidden" style={{ aspectRatio: abstained || geom.count < data.length ? undefined : `${width}/${height}` }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={"bpm-line-chart " + className}
        style={{ width: "100%", height: "auto", overflow: "visible" }}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={label}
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
        {geom.point ? <circle {...geom.point} r={Math.min(3,geom.pad)} fill={stroke}/> :
          <path d={geom.path} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      {geom.count < data.length && <small>{locale === "en" ?
        geom.count + " of " + data.length + " points shown" :
        geom.count + " points affichés sur " + data.length}</small>}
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
