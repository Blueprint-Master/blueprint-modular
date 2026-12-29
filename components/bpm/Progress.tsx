"use client";

import { useBpmLocale } from "./i18n";
import React from "react";
import {
  interpret,
  judgmentColor,
  judgmentLabel,
  lastValue,
  trajectoryIssue,
  type InterpretContext,
  type TrajectoryPoint,
} from "./interpret";

/**
 * @component bpm.progress
 * @description Barre de progression.
 */
export interface ProgressProps {
  /** Valeur actuelle, ou trajectoire v(t) [{t, v}] (le dernier point remplit la barre ; la tendance est jugée si context est fourni). */
  value?: number | TrajectoryPoint[];
  max?: number;
  label?: string;
  showValue?: boolean;
  className?: string;
  /** Contexte de jugement { reference, direction, comparisonFrame? } : la barre prend la couleur du jugement et une ligne écart/tendance est révélée sous la barre. Additif : sans context, rendu inchangé. */
  context?: InterpretContext;
}

/**
 * @component bpm.progress
 * @description Barre de progression (value/max) pour avancement de tâche ou objectif (ex. TRS cible).
 * @example
 * bpm.progress({ value: 74, max: 100, label: "TRS cible 80%", showValue: true })
 * @props
 * - value (number, optionnel) — Valeur actuelle. Default: 0.
 * - max (number, optionnel) — Valeur max. Default: 1.
 * - label (string, optionnel) — Libelle au-dessus.
 * - showValue (boolean, optionnel) — Afficher le pourcentage. Default: true.
 * - className (string, optionnel) — Classes CSS.
 * - context (InterpretContext, optionnel) — Contexte de jugement { reference, direction } : couleur + ligne écart/tendance via interpret.
 * @usage Avancement commande, TRS ligne, objectif commercial.
 * @context PARENT: bpm.panel | bpm.card | bpm.tabs. ASSOCIATED: bpm.metric, bpm.slider. FORBIDDEN: aucun.
 */
export function Progress({
  value,
  max = 1,
  label,
  showValue = true,
  className = "",
  context,
}: ProgressProps) {
  const locale = useBpmLocale();
  const en = locale === "en";
  if (value === undefined && !context) value = 0;
  const judgment = context ? interpret(value ?? NaN, context) : null;
  const current = Array.isArray(value)
    ? judgment?.current ?? (trajectoryIssue(value) ? NaN : lastValue(value))
    : value;
  if (current == null || !Number.isFinite(current) || !Number.isFinite(max) || max <= 0 ||
      current < 0 || current > max) {
    const name = label || (en ? "Progress" : "Progression");
    const unavailable = en ? "Progress unavailable" : "Progression indisponible";
    return <div role="progressbar" aria-label={name} aria-valuetext={unavailable}
      data-judgment="abstain">{name} — {unavailable}</div>;
  }
  const fillColor = judgment ? judgmentColor(judgment) : "var(--bpm-accent)";
  const pct = max > 0 ? Math.min(100, Math.max(0, (current / max) * 100)) : 0;
  return (
    <div
      className={`bpm-progress-wrap ${className}`.trim()}
      data-judgment={judgment ? judgment.level.status : undefined}
    >
      {(label != null || showValue) && (
        <div className="flex justify-between items-center mb-1"
          style={{ display:"flex", gap:8, justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
          {label != null && (
            <span className="text-sm" style={{ color: "var(--bpm-text-primary)" }}>{label}</span>
          )}
          {showValue && (
            <span className="text-sm tabular-nums" style={{ color: "var(--bpm-text-secondary)" }}>
              {Math.round(pct)} %
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar" aria-label={label || (en ? "Progress" : "Progression")}
        aria-valuenow={max > 0 ? current : undefined}
        aria-valuemin={0}
        aria-valuemax={max}
        className="bpm-progress-track h-2 rounded-full overflow-hidden"
        style={{ background: "var(--bpm-bg-secondary, #e2e8f0)", height:8, borderRadius:8, overflow:"hidden" }}
      >
        <div
          className="bpm-progress-fill h-full rounded-full transition-[width]"
          style={{ height:"100%", width: `${pct}%`, background: fillColor }}
        />
      </div>
      {judgment && (
        <div role="status" className="text-xs mt-1" style={{ color: fillColor, marginTop:5 }}>
          {judgmentLabel(judgment, { locale, language: locale })}
        </div>
      )}
    </div>
  );
}
