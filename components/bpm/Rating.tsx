"use client";

import React from "react";
import { useBpmLocale } from "./i18n";
import {
  interpret,
  judgmentColor,
  judgmentLabel,
  trendArrow,
  type InterpretContext,
  type TrajectoryPoint,
} from "./interpret";

/**
 * @component bpm.rating
 * @description Composant d'évaluation par étoiles cliquables avec taille personnalisable.
 * @example
 * bpm.rating({ value: 3, max: 5, onChange: setRating, size: "medium" })
 *
 * @param {object} props
 * @param {number} [props.value=0] - Note actuelle. Optionnel.
 * @param {number} [props.max=5] - Nombre maximum d'étoiles. Optionnel.
 * @param {function} [props.onChange] - Callback au clic sur une étoile. Optionnel.
 * @param {boolean} [props.disabled=false] - Désactive l'interaction. Optionnel.
 * @param {"small"|"medium"|"large"} [props.size="medium"] - Taille des étoiles. Optionnel.
 * @param {TrajectoryPoint[]} [props.history] - Historique v(t) de la note, pour la tendance. Optionnel.
 * @param {InterpretContext} [props.context] - Contexte de jugement (ex. note cible) : étoiles colorées par le verdict + suffixe écart/tendance. Optionnel.
 *
 * @associated bpm.slider, bpm.metric
 * @parent bpm.card, bpm.table, bpm.commentThread
 * @forbidden Mesure continue à juger — utiliser bpm.metric avec context
 */
export interface RatingProps {
  value?: number;
  max?: number;
  onChange?: (value: number) => void;
  disabled?: boolean;
  size?: "small" | "medium" | "large";
  /** Historique v(t) [{t, v}] de la note — révèle la tendance si context est fourni. */
  history?: TrajectoryPoint[];
  /** Contexte de jugement { reference, direction } (ex. note cible 4.0) : les étoiles pleines prennent la couleur du verdict et un suffixe écart/tendance role=status est révélé. Additif : sans context, rendu inchangé. */
  context?: InterpretContext;
}

const sizeClasses: Record<string, string> = {
  small: "text-lg",
  medium: "text-2xl",
  large: "text-3xl",
};

export function Rating(props: RatingProps) {
  const {
    value = 0,
    max = 5,
    onChange,
    disabled = false,
    size = "medium",
    history,
    context,
  } = props;
  const en = useBpmLocale() === "en";
  // Keep the number of interactive controls bounded. A rating scale is discrete.
  if (!Number.isSafeInteger(max) || max < 1 || max > 100 ||
      !Number.isFinite(value) || value < 0 || value > max) {
    return <span role="status" data-judgment="abstain">
      {en ? "Rating unavailable" : "Note indisponible"}
    </span>;
  }
  const stars = Array.from({ length: max }, (_, i) => i + 1);
  const numberLabel = en ? String(value) : String(value).replace(".", ",");
  const historyJudgment = context && Array.isArray(history) &&
    history.every(point => point && Number.isFinite(point.v) && point.v >= 0 && point.v <= max)
    ? interpret(history, context)
    : null;
  // The explicit score drives the verdict. History can add a trend only for that same score.
  const judgment = context
    ? historyJudgment?.current === value ? historyJudgment : interpret(value, context)
    : null;
  const filledColor = judgment ? judgmentColor(judgment) : "var(--bpm-accent)";
  const judgmentText = judgment ? judgmentLabel(judgment, { locale: en ? "en" : "fr" }) : "";

  return (
    <div
      className="bpm-rating flex gap-0.5 items-center"
      role="group"
      aria-label={
        (en ? "Rating " : "Note ") +
        numberLabel +
        (en ? " out of " : " sur ") +
        max +
        (judgmentText ? " — " + judgmentText : "")
      }
      data-judgment={judgment ? judgment.level.status : undefined}
    >
      {stars.map((star) => {
        const filled = star <= value;
        const partial = value - (star - 1);
        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            onClick={() => onChange && onChange(star)}
            className={
              "p-0.5 rounded transition-opacity " +
              (sizeClasses[size] || sizeClasses.medium)
            }
            style={{
              color: filled ? filledColor : "var(--bpm-text-muted)",
              cursor: disabled ? "default" : "pointer",
            }}
            aria-label={star + (en ? " out of " : " sur ") + max}
            aria-pressed={star === value}
          >
            {partial > 0 && partial < 1 ? (
              <span aria-hidden="true" style={{ position: "relative", display: "inline-block" }}>
                ☆
                <span style={{
                  position: "absolute",
                  inset: 0,
                  clipPath: `inset(0 ${100 - partial * 100}% 0 0)`,
                  color: filledColor,
                }}>★</span>
              </span>
            ) : filled ? "★" : "☆"}
          </button>
        );
      })}
      {!Number.isInteger(value) && (
        <span className="text-xs ml-1" aria-hidden="true">{`${numberLabel} / ${max}`}</span>
      )}
      {judgment && (
        <span
          role="status"
          className="text-xs ml-1"
          style={{ color: filledColor }}
        >
          {judgment.level.status === "abstain" ? judgmentText : <>{judgment.level.gap >= 0 ? "▲" : "▼"}{" "}
          {Math.abs(judgment.level.gap).toFixed(1)} vs cible
          {judgment.trend ? ` ${trendArrow(judgment)}` : ""}</>}
        </span>
      )}
    </div>
  );
}
