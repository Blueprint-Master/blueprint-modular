"use client";

import { representatives, unitPosition } from "./plot-scale";
import { useBpmLocale } from "./i18n";
import React, { useMemo } from "react";
import {
  interpret,
  judgmentColor,
  judgmentLabel,
  type InterpretContext,
} from "./interpret";

/**
 * @component bpm.predictiveChart
 * @description Graphique de prévision avec données historiques, prédictions et intervalle de confiance.
 * @example
 * bpm.predictiveChart({ historical: [{x:1,y:10}], predicted: [{x:2,y:15}], confidenceUpper: [{x:2,y:18}], confidenceLower: [{x:2,y:12}], todayX: 1.5 })
 *
 * @param {object} props
 * @param {{ x: number; y: number }[]} props.historical - Points historiques. Obligatoire.
 * @param {{ x: number; y: number }[]} props.predicted - Points prédits (ligne pointillée). Obligatoire.
 * @param {{ x: number; y: number }[]} [props.confidenceUpper] - Borne supérieure de confiance. Optionnel.
 * @param {{ x: number; y: number }[]} [props.confidenceLower] - Borne inférieure de confiance. Optionnel.
 * @param {number} [props.todayX] - Position X de la ligne "aujourd'hui". Optionnel.
 * @param {number} [props.width=520] - Largeur du SVG. Optionnel.
 * @param {number} [props.height=220] - Hauteur du SVG. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {InterpretContext} [props.context] - Contexte de jugement : la trajectoire PRÉDITE est jugée par interpret (couleur de la prévision, repère pointillé, verdict). Optionnel.
 *
 * @associated bpm.lineChart, bpm.liveChart, bpm.metric
 */
export interface PredictiveChartProps {
  historical: { x: number; y: number }[];
  predicted: { x: number; y: number }[];
  confidenceUpper?: { x: number; y: number }[];
  confidenceLower?: { x: number; y: number }[];
  todayX?: number;
  width?: number;
  height?: number;
  className?: string;
  /** Contexte de jugement { reference, direction } : la trajectoire prédite est jugée par interpret — la prévision (pointillés) prend la couleur du verdict, le repère est tracé, l'aria-label décrit le jugement. Additif : sans context, rendu inchangé. */
  context?: InterpretContext;
}

function pathLine(pts: { x: number; y: number }[], sx: (x: number) => number, sy: (y: number) => number) {
  if (pts.length === 0) return "";
  return pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${sx(p.x)} ${sy(p.y)}`)
    .join(" ");
}

export function PredictiveChart({
  historical,
  predicted,
  confidenceUpper,
  confidenceLower,
  todayX,
  width = 520,
  height = 220,
  className = "",
  context,
}: PredictiveChartProps) {
  const en = useBpmLocale() === "en";
  const pad = { l: 36, r: 16, t: 12, b: 28 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;

  const judgment = useMemo(() => {
    if (!context) return null;
    return interpret(
      predicted.map((p) => ({ t: p?.x, v: p?.y })),
      context
    );
  }, [predicted, context]);

  const unavailable = <span role="status" data-judgment="abstain">
    {en ? "Forecast unavailable" : "Prévision indisponible"}
  </span>;
  if (![innerW,innerH].every(n=>Number.isFinite(n) && n>0) ||
      (todayX != null && !Number.isFinite(todayX))) return unavailable;
  if (!historical.length && !predicted.length) {
    const message = en ? "No forecast data" : "Aucune donnée de prévision";
    return <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className={className}
      style={{ maxWidth: "100%", height: "auto" }} role="img" aria-label={message} data-judgment="abstain">
      <text x="50%" y="50%" textAnchor="middle" fill="currentColor">{message}</text>
    </svg>;
  }
  let minX = Infinity, maxX = -Infinity, minY = 0, maxY = 1;
  for (const series of [historical,predicted,confidenceUpper ?? [],confidenceLower ?? []]) {
    for (const point of series) {
      if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y)) return unavailable;
      minX = Math.min(minX,point.x);
      maxX = Math.max(maxX,point.x);
      minY = Math.min(minY,point.y);
      maxY = Math.max(maxY,point.y);
    }
  }
  if (todayX != null) {
    minX = Math.min(minX,todayX);
    maxX = Math.max(maxX,todayX);
  }
  if (judgment && judgment.level.status !== "abstain" && context) {
    minY = Math.min(minY, context.reference);
    maxY = Math.max(maxY, context.reference);
  }
  const sx = (x:number) => pad.l + (minX === maxX ? 0.5 : unitPosition(x,minX,maxX))*innerW;
  const sy = (y:number) => pad.t + innerH - unitPosition(y,minY,maxY)*innerH;
  const hist = representatives(historical,innerW).map(i=>historical[i]);
  const pred = representatives(predicted,innerW).map(i=>predicted[i]);
  const histPath = pathLine(hist,sx,sy);
  const predPath = pathLine(pred,sx,sy);
  let bandPath = "";
  let interval: { x: number; top: number; bottom: number } | null = null;
  let reducedBand = false;
  if (confidenceUpper?.length || confidenceLower?.length) {
    if (!confidenceUpper || !confidenceLower || confidenceUpper.length !== confidenceLower.length ||
        confidenceUpper.some((p,i)=> p.x !== confidenceLower[i].x || p.y < confidenceLower[i].y ||
          (i>0 && p.x<=confidenceUpper[i-1].x))) return unavailable;
    if (confidenceUpper.length === 1) {
      // A one-date interval has no fill area. Draw a capped range instead.
      interval = {x: sx(confidenceUpper[0].x), top: sy(confidenceUpper[0].y), bottom: sy(confidenceLower[0].y)};
    } else {
      // Keep both boundaries on the same x coordinates, including either side's extrema.
      const ids = [...new Set([...representatives(confidenceUpper,innerW),
        ...representatives(confidenceLower,innerW)])].sort((a,b)=>a-b);
      reducedBand = ids.length < confidenceUpper.length;
      const points = ids.map(i=>confidenceUpper[i]).concat(ids.reverse().map(i=>confidenceLower[i]));
      bandPath = "M " + points.map(p=>sx(p.x)+","+sy(p.y)).join(" L ") + " Z";
    }
  }
  const reduced = reducedBand || hist.length < historical.length || pred.length < predicted.length;
  const caption = en ? "Forecast" : "Prévision";
  const tx = todayX != null ? sx(todayX) : null;

  return (
    <>
    <svg
      viewBox={`0 0 ${width} ${height}`} width={width}
      height={height}
      className={className}
      style={{ maxWidth: "100%", height: "auto", background: "var(--bpm-bg-secondary)", borderRadius: "var(--bpm-radius)" }}
      role="img"
      aria-label={judgment ? caption + " — " + judgmentLabel(judgment,{locale: en ? "en" : "fr", language: en ? "en" : "fr"}) : caption}
      data-judgment={judgment ? judgment.level.status : undefined}
    >
      <rect
        x={pad.l}
        y={pad.t}
        width={innerW}
        height={innerH}
        fill="var(--bpm-surface)"
        stroke="var(--bpm-border)"
      />
      {bandPath ? (
        <path d={bandPath} fill="var(--bpm-accent-soft)" stroke="none" opacity={0.85} />
      ) : null}
      {interval && (
        <path d={`M ${interval.x} ${interval.top} V ${interval.bottom} M ${interval.x-5} ${interval.top} h 10 M ${interval.x-5} ${interval.bottom} h 10`}
          stroke="var(--bpm-accent)" strokeWidth={2} fill="none" />
      )}
      {hist.length === 1 ? <circle cx={sx(hist[0].x)} cy={sy(hist[0].y)} r={3} fill="var(--bpm-accent)"/> : histPath ? (
        <path
          d={histPath}
          fill="none"
          stroke="var(--bpm-accent)"
          strokeWidth={2.5}
        />
      ) : null}
      {judgment && judgment.level.status !== "abstain" && context ? (
        <line
          x1={pad.l}
          y1={sy(context.reference)}
          x2={pad.l + innerW}
          y2={sy(context.reference)}
          stroke="var(--bpm-text-secondary)"
          strokeWidth={1}
          strokeDasharray="4 4"
          opacity={0.6}
        />
      ) : null}
      {pred.length === 1 ? <circle cx={sx(pred[0].x)} cy={sy(pred[0].y)} r={4} strokeDasharray="4 2"
        stroke={judgment ? judgmentColor(judgment) : "var(--bpm-accent)"} strokeWidth={2} fill="var(--bpm-surface)" /> : predPath ? (
        <path
          d={predPath}
          fill="none"
          stroke={judgment ? judgmentColor(judgment) : "var(--bpm-accent)"}
          strokeWidth={2}
          strokeDasharray="6 4"
          opacity={0.95}
        />
      ) : null}
      {tx != null ? (
        <line
          x1={tx}
          y1={pad.t}
          x2={tx}
          y2={height - pad.b}
          stroke="var(--bpm-warning)"
          strokeWidth={1.5}
          strokeDasharray="4 3"
        />
      ) : null}
    </svg>
    {reduced && <small>{en ? "Sampled plot · " : "Tracé échantillonné · "}{historical.length + predicted.length}{en ? " source points" : " points sources"}</small>}
    </>
  );
}
