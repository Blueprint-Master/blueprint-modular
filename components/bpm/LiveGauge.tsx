"use client";

import { useBpmLocale } from "./i18n";
import React from "react";
import {
  interpret,
  judgmentColor,
  judgmentLabel,
  lastValue,
  trajectoryIssue,
  trendArrow,
  type InterpretContext,
  type TrajectoryPoint,
} from "./interpret";

export type LiveGaugeSize = "sm" | "md" | "lg";

/**
 * @component bpm.liveGauge
 * @description Jauge demi-cercle avec aiguille et zones colorées (normal/avertissement/critique).
 * @example
 * bpm.liveGauge({ value: 75, min: 0, max: 100, warningAbove: 70, criticalAbove: 90, label: "CPU" })
 *
 * @param {object} props
 * @param {number} props.value - Valeur actuelle affichée. Obligatoire.
 * @param {number} [props.min=0] - Valeur minimale de l'échelle. Optionnel.
 * @param {number} [props.max=100] - Valeur maximale de l'échelle. Optionnel.
 * @param {number} [props.warningAbove] - Seuil d'avertissement (zone jaune). Optionnel.
 * @param {number} [props.criticalAbove] - Seuil critique (zone rouge). Optionnel.
 * @param {"sm"|"md"|"lg"} [props.size="md"] - Taille de la jauge. Optionnel.
 * @param {string} [props.label] - Libellé affiché sous la jauge. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {InterpretContext} [props.context] - Contexte de jugement : la valeur affichée prend la couleur du jugement, écart/tendance révélés sous la jauge. Optionnel.
 *
 * @associated bpm.liveChart, bpm.metric, bpm.progress
 */
export interface LiveGaugeProps {
  /** Valeur actuelle, ou trajectoire v(t) [{t, v}] (l'aiguille pointe le dernier point ; tendance jugée si context fourni). */
  value: number | TrajectoryPoint[];
  min?: number;
  max?: number;
  warningAbove?: number;
  criticalAbove?: number;
  size?: LiveGaugeSize;
  label?: string;
  className?: string;
  /** Contexte de jugement { reference, direction, comparisonFrame? } : interpret() colore la valeur et révèle écart au repère + tendance + anomalie sous la jauge. Additif : sans context, rendu inchangé. */
  context?: InterpretContext;
}

const sizeMap: Record<LiveGaugeSize, { w: number; h: number; stroke: number }> = {
  sm: { w: 160, h: 96, stroke: 10 },
  md: { w: 220, h: 128, stroke: 12 },
  lg: { w: 280, h: 160, stroke: 14 },
};

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = (deg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/**
 * Jauge demi-cercle avec aiguille et zones seuil (normal / avertissement / critique).
 */
export function LiveGauge({
  value,
  min = 0,
  max = 100,
  warningAbove,
  criticalAbove,
  size = "md",
  label,
  className = "",
  context,
}: LiveGaugeProps) {
  const locale = useBpmLocale();
  const en = locale === "en";
  const judgment = context ? interpret(value, context) : null;
  let current = judgment?.current ?? value;
  if (Array.isArray(current)) current = trajectoryIssue(current) ? NaN : lastValue(current);

  const span = Number.isFinite(min) && Number.isFinite(max) ? max - min : NaN;
  if (!Object.prototype.hasOwnProperty.call(sizeMap, size) || !Number.isFinite(current) ||
      !Number.isFinite(span) || span <= 0) {
    return <span role="status" data-judgment="abstain">
      {en ? "Measurement unavailable" : "Mesure indisponible"}
    </span>;
  }
  const scale = current < min ? "below" : current > max ? "above" : "within";
  const { w, h, stroke } = sizeMap[size];
  const cx = w / 2;
  const cy = h - 4;
  const r = Math.min(w * 0.42, (h - 8) * 0.9);
  const angleFor = (v: number) => 180 + ((v - min) / span) * 180;
  const angle = scale === "within" ? angleFor(current) : null;
  const needle = angle === null ? null : polar(cx, cy, r * 0.9, angle);

  const arcPath = (a0: number, a1: number) => {
    const p0 = polar(cx, cy, r, a0);
    const p1 = polar(cx, cy, r, a1);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
    return `M ${p0.x} ${p0.y} A ${r} ${r} 0 ${large} 1 ${p1.x} ${p1.y}`;
  };

  // Named thresholds are ordered. A reversed pair must not silently swap meanings.
  const limits = warningAbove != null && criticalAbove != null
    ? { warning: warningAbove, critical: criticalAbove } : null;
  const zones = limits && Number.isFinite(limits.warning) && Number.isFinite(limits.critical) &&
    min <= limits.warning && limits.warning < limits.critical && limits.critical <= max
    ? limits : null;

  return (
    <div
      className={className}
      style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}
      data-scale={scale}
      data-judgment={judgment ? judgment.level.status : undefined}
    >
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label || (en ? "Gauge" : "Jauge")}>
        <path d={arcPath(180, 360)} fill="none" stroke="var(--bpm-border)" strokeWidth={stroke} strokeLinecap="round" opacity={0.45} />
        {angle !== null && (zones ? (
          <>
            {zones.warning > min && <path d={arcPath(180, angleFor(zones.warning))} fill="none" stroke="var(--bpm-success)" strokeWidth={stroke} strokeLinecap="round" opacity={0.85} />}
            <path d={arcPath(angleFor(zones.warning), angleFor(zones.critical))} fill="none" stroke="var(--bpm-warning)" strokeWidth={stroke} strokeLinecap="round" opacity={0.9} />
            {zones.critical < max && <path d={arcPath(angleFor(zones.critical), 360)} fill="none" stroke="var(--bpm-error)" strokeWidth={stroke} strokeLinecap="round" />}
          </>
        ) : angle > 180 && (
          <path d={arcPath(180, angle)} fill="none" stroke="var(--bpm-accent)"
            strokeWidth={stroke} strokeLinecap="round" />
        ))}
        {needle && <line
          x1={cx} y1={cy} x2={needle.x} y2={needle.y}
          stroke="var(--bpm-text-primary)" strokeWidth={2.5} strokeLinecap="round"
          style={{ transition: "stroke 0.2s ease" }}
        />}
        <circle cx={cx} cy={cy} r={5} fill="var(--bpm-surface)" stroke="var(--bpm-border)" strokeWidth={1.5} />
      </svg>
      {label ? <span style={{ fontSize: 12, color: "var(--bpm-text-secondary)", marginTop: 2 }}>{label}</span> : null}
      <span
        style={{
          fontSize: 18,
          fontWeight: 600,
          color: judgment ? judgmentColor(judgment) : "var(--bpm-text-primary)",
        }}
      >
        {String(current).replace(".", en ? "." : ",")}
        {judgment?.trend ? ` ${trendArrow(judgment)}` : ""}
      </span>
      {scale !== "within" && <span role="status">{en ? "Out of scale" : "Hors échelle"}</span>}
      {limits && !zones && <span role="status">{en ? "Thresholds unavailable" : "Seuils indisponibles"}</span>}
      {judgment && (
        <span role="status" style={{ fontSize: 11, color: judgmentColor(judgment) }}>
          {judgmentLabel(judgment, { locale, language: locale })}
        </span>
      )}
    </div>
  );
}
