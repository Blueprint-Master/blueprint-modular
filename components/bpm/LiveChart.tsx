"use client";

import { representatives, unitPosition } from "./plot-scale";
import { useBpmLocale } from "./i18n";
import React, { useEffect, useMemo, useState } from "react";
import {
  interpret,
  judgmentColor,
  judgmentLabel,
  type InterpretContext,
} from "./interpret";

/**
 * @component bpm.liveChart
 * @description Graphique temps réel avec fenêtre glissante, seuils en pointillés et rafraîchissement automatique.
 * @example
 * bpm.liveChart({ data: [{ timestamp: Date.now(), value: 42 }], bufferDuration: 60, refreshInterval: 1000 })
 *
 * @param {object} props
 * @param {LiveChartDatum[]} props.data - Points { timestamp, value }. Obligatoire.
 * @param {number} [props.bufferDuration=120] - Durée de la fenêtre en secondes. Optionnel.
 * @param {{ value: number; label?: string }[]} [props.thresholds=[]] - Lignes de seuil horizontales. Optionnel.
 * @param {number} [props.refreshInterval] - Intervalle de rafraîchissement en ms. Optionnel.
 * @param {number} [props.width=400] - Largeur du graphique. Optionnel.
 * @param {number} [props.height=180] - Hauteur du graphique. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {InterpretContext} [props.context] - Contexte de jugement : courbe colorée par le verdict, repère pointillé, verdict sous le graphique. Optionnel.
 *
 * @associated bpm.liveGauge, bpm.lineChart, bpm.sparkline
 */
export interface LiveChartDatum {
  timestamp: number;
  value: number;
}

/**
 * @component bpm.liveChart
 * @description Graphique en temps réel (mise à jour continue).
 */
export interface LiveChartProps {
  data: LiveChartDatum[];
  bufferDuration?: number;
  thresholds?: { value: number; label?: string }[];
  refreshInterval?: number;
  width?: number;
  height?: number;
  className?: string;
  /** Contexte de jugement { reference, direction, comparisonFrame? } : la fenêtre courante est jugée par interpret (couleur de courbe selon le verdict, repère pointillé, verdict écart/tendance sous le graphique). Additif : sans context, rendu inchangé. */
  context?: InterpretContext;
}

interface ChartGeom {
  linePath: string;
  pad: number;
  wInner: number;
  count: number;
  sx: (t: number) => number;
  sy: (v: number) => number;
}

/**
 * Série temporelle filtrée par fenêtre glissante, seuils en pointillés et rafraîchissement optionnel.
 */
export function LiveChart({
  data,
  bufferDuration = 120,
  thresholds = [],
  refreshInterval,
  width = 400,
  height = 180,
  className = "",
  context,
}: LiveChartProps) {
  const en = useBpmLocale() === "en";
  const [tick, setNow] = useState(() => Date.now());
  // Parent-driven updates also advance the window without a refresh timer.
  const now = useMemo(() => Math.max(tick, Date.now()), [tick, data]);

  useEffect(() => {
    if (refreshInterval == null || !Number.isFinite(refreshInterval) || refreshInterval <= 0 || refreshInterval > 2147483647) return;
    const id = setInterval(() => setNow(Date.now()), refreshInterval);
    return () => clearInterval(id);
  }, [refreshInterval]);

  const windowMs = bufferDuration * 1000;
  const filtered = useMemo(
    () => data.filter((d) => d?.timestamp >= now - windowMs && d.timestamp <= now).sort((a, b) => a.timestamp - b.timestamp),
    [data, now, windowMs]
  );

  const judgment = useMemo(() => {
    if (!context) return null;
    return interpret(
      filtered.map((d) => ({ t: d.timestamp, v: d.value })),
      context
    );
  }, [filtered, context]);

  const geom = useMemo((): ChartGeom | null => {
    if (!filtered.length) return null;
    const minT = filtered[0].timestamp;
    const maxT = filtered[filtered.length-1].timestamp;
    const thr = thresholds.map((t) => t?.value);
    if (judgment && judgment.level.status !== "abstain" && context) thr.push(context.reference);
    let minV = thr.length ? Infinity : 0;
    let maxV = thr.length ? -Infinity : 1;
    for (const v of thr) {
      minV = Math.min(minV, v);
      maxV = Math.max(maxV, v);
    }
    const series = filtered.map(({timestamp:x,value:y}) => {
      minV = Math.min(minV, y);
      maxV = Math.max(maxV, y);
      return {x,y};
    });
    const pad = Math.min(12,width/4,height/4);
    const wInner = width - pad * 2;
    const hInner = height - pad * 2;
    const sx = (t: number) => minT === maxT ? width/2 : pad + unitPosition(t,minT,maxT) * wInner;
    const sy = (v: number) => minV === maxV ? height/2 : height - pad - unitPosition(v,minV,maxV) * hInner;
    const ids = representatives(series,wInner);
    const linePath = ids.map((j,i) => {
      const p = series[j];
      return (i === 0 ? "M " : "L ") + sx(p.x) + " " + sy(p.y);
    }).join(" ");
    return { linePath, pad, wInner, count:ids.length, sx, sy };
  }, [filtered, width, height, thresholds, judgment, context]);

  const thresholdLines = useMemo(() => {
    if (!geom) return [];
    return thresholds.map((th) => ({
      y: geom.sy(th?.value),
      x1: geom.pad,
      x2: geom.pad + geom.wInner,
      label: th?.label,
    }));
  }, [geom, thresholds]);

  if (![windowMs,width,height].every(x=>Number.isFinite(x) && x>0) ||
      data.some(d => !Number.isFinite(d?.timestamp)) ||
      filtered.some(d => !Number.isFinite(d.value)) ||
      thresholds.some(t => !Number.isFinite(t?.value))) {
    return <span role="status" data-judgment="abstain">{en ? "Measurement unavailable" : "Mesure indisponible"}</span>;
  }
  return (
    <div className={className} style={{ width: "100%", maxWidth: width }}>
      <svg
        width="100%"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={judgment ? judgmentLabel(judgment, { locale: en ? "en" : "fr", language: en ? "en" : "fr" }) : (en ? "Live readings" : "Mesures en direct") + " · " + filtered.length}
        data-judgment={judgment ? judgment.level.status : undefined}
        style={{
          display: "block",
          border: "1px solid var(--bpm-border)",
          borderRadius: "var(--bpm-radius)",
          background: "var(--bpm-surface)",
        }}
      >
        {thresholdLines.map((ln, i) => (
          <line
            key={i}
            x1={ln.x1}
            x2={ln.x2}
            y1={ln.y}
            y2={ln.y}
            stroke="var(--bpm-warning)"
            strokeWidth={1}
            strokeDasharray="6 4"
            opacity={0.9}
          />
        ))}
        {judgment && judgment.level.status !== "abstain" && context && geom && (
          <line
            x1={geom.pad}
            x2={geom.pad + geom.wInner}
            y1={geom.sy(context.reference)}
            y2={geom.sy(context.reference)}
            stroke="var(--bpm-text-secondary)"
            strokeWidth={1}
            strokeDasharray="4 4"
            opacity={0.6}
          />
        )}
        {geom && filtered.length === 1 ?
          <circle cx={geom.sx(filtered[0].timestamp)} cy={geom.sy(filtered[0].value)}
            r={Math.min(3,geom.pad)} fill={judgment ? judgmentColor(judgment) : "var(--bpm-accent)"} /> :
          geom?.linePath ? (
          <path
            d={geom.linePath}
            fill="none"
            stroke={judgment ? judgmentColor(judgment) : "var(--bpm-accent)"}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <text x={width / 2} y={height / 2} textAnchor="middle" fill="var(--bpm-text-secondary)" fontSize={12}>
            {en ? "No data in this window" : "Aucune donnée dans la fenêtre"}
          </text>
        )}
      </svg>
      {geom && geom.count < filtered.length && <small>{en ?
        geom.count + " of " + filtered.length + " points shown" :
        geom.count + " points affichés sur " + filtered.length}</small>}
      {judgment && (
        <div role="status" style={{ fontSize: 12, marginTop: 4, color: judgmentColor(judgment) }}>
          {judgmentLabel(judgment,{locale: en ? "en" : "fr", language: en ? "en" : "fr"})}
        </div>
      )}
    </div>
  );
}
