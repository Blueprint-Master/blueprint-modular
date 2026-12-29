"use client";

import React from "react";

/**
 * @component bpm.divider
 * @description Séparateur horizontal avec label optionnel.
 */
export interface DividerProps {
  label?: string;
  orientation?: "horizontal" | "vertical";
  /** Épaisseur en pixels (défaut 1). */
  thickness?: number;
  /** Couleur de la ligne (CSS, ex. var(--bpm-border), #ccc, rgb(0,0,0)). */
  color?: string;
  className?: string;
}

/**
 * @component bpm.divider
 * @description Ligne de separation horizontale ou verticale (optionnellement avec libelle) entre blocs.
 * @example
 * bpm.divider({ label: "ou", orientation: "horizontal" })
 * @props
 * - label (string, optionnel) — Texte centre sur la ligne.
 * - orientation ('horizontal' | 'vertical', optionnel) — Sens. Default: 'horizontal'.
 * - thickness (number, optionnel) — Epaisseur en px. Default: 1.
 * - color (string, optionnel) — Couleur CSS. Default: var(--bpm-border).
 * - className (string, optionnel) — Classes CSS.
 * @usage Separation de sections, separateur ou dans formulaire.
 * @context PARENT: bpm.panel | bpm.card | page. ASSOCIATED: bpm.input, bpm.button. FORBIDDEN: aucun.
 */
export function Divider({
  label,
  orientation = "horizontal",
  thickness = 1,
  color = "var(--bpm-border)",
  className = "",
}: DividerProps) {
  const size = Number.isFinite(thickness) ? Math.max(0, thickness) : 1;
  const lineStyle: React.CSSProperties = {
    background: color,
    ...(orientation === "horizontal"
      ? { height: size, minHeight: size }
      : { width: size, minWidth: size }),
  };
  if (orientation === "vertical") {
    return (
      <div
        className={`bpm-divider self-stretch ${className}`.trim()}
        role="separator"
        aria-orientation="vertical"
        style={lineStyle}
      />
    );
  }
  return (
    <div
      className={`bpm-divider flex items-center gap-2 ${className}`.trim()}
      role="separator"
      aria-orientation="horizontal"
      aria-label={label || undefined}
      style={{ minWidth: 0, maxWidth: "100%" }}
    >
      <span className="flex-1" style={lineStyle} />
      {label != null && (
        <span className="text-sm px-2" style={{ color: "var(--bpm-text-secondary)", minWidth: 0, overflowWrap: "anywhere", textAlign: "center" }}>{label}</span>
      )}
      <span className="flex-1" style={lineStyle} />
    </div>
  );
}
