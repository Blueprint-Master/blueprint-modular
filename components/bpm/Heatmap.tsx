"use client";

import { unitPosition } from "./plot-scale";
import { useBpmLocale } from "./i18n";
import React, { useCallback, useMemo, useState } from "react";
import { interpret, judgmentColor, judgmentLabel, type InterpretContext } from "./interpret";

/**
 * @component bpm.heatmap
 * @description Grille de valeurs numériques avec dégradé de couleur, infobulle au survol et clic optionnel sur cellule.
 * @example
 * bpm.heatmap({ data: [[1,2],[3,4]], xLabels: ["A","B"], yLabels: ["X","Y"], colorScale: { min: "#fff", max: "#f00" } })
 *
 * @param {object} props
 * @param {number[][]} props.data - Matrice 2D de valeurs numériques. Obligatoire.
 * @param {string[]} props.xLabels - Libellés des colonnes. Obligatoire.
 * @param {string[]} props.yLabels - Libellés des lignes. Obligatoire.
 * @param {{ min: string; max: string }} props.colorScale - Couleurs min/max du dégradé. Obligatoire.
 * @param {number} [props.valueMin] - Valeur minimale pour l'échelle. Optionnel, calculé automatiquement.
 * @param {number} [props.valueMax] - Valeur maximale pour l'échelle. Optionnel, calculé automatiquement.
 * @param {boolean} [props.showValues=false] - Affiche les valeurs dans les cellules. Optionnel.
 * @param {function} [props.onCellClick] - Callback au clic sur une cellule (row, col, value). Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {InterpretContext} [props.context] - Contexte de jugement : chaque cellule est jugée vs le repère (liseré coloré sur les écarts, valeurs hors normalRange soulignées, infobulle enrichie du verdict). Optionnel.
 */
export interface HeatmapProps {
  data: number[][];
  xLabels: string[];
  yLabels: string[];
  colorScale: { min: string; max: string };
  valueMin?: number;
  valueMax?: number;
  showValues?: boolean;
  onCellClick?: (row: number, col: number, value: number) => void;
  className?: string;
  /** Contexte de jugement { reference, direction, comparisonFrame? } : chaque cellule est jugée par interpret — liseré coloré par verdict (hors zone neutre), data-judgment par cellule, infobulle enrichie. Anomalie uniquement hors des limites explicites normalRange. Additif : sans context, rendu inchangé. */
  context?: InterpretContext;
}

function clamp01(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t;
}

/**
 * Grille de valeurs avec dégradé de couleur, infobulle et clic optionnel.
 */
export function Heatmap({
  data,
  xLabels,
  yLabels,
  colorScale,
  valueMin: vminIn,
  valueMax: vmaxIn,
  showValues = false,
  onCellClick,
  className = "",
  context,
}: HeatmapProps) {
  const en = useBpmLocale() === "en";
  const judgeCell = useCallback(
    (v: number) => {
      if (!context || !Number.isFinite(v)) return null;
      return interpret(v, context);
    },
    [context]
  );
  const { minV, maxV, cols } = useMemo(() => {
    let lo = Infinity, hi = -Infinity, cols = 0;
    for (const row of data) {
      if (!Array.isArray(row)) continue;
      cols = Math.max(cols, row.length);
      for (const v of row) if (Number.isFinite(v)) {
        lo = Math.min(lo, v);
        hi = Math.max(hi, v);
      }
    }
    return { minV: vminIn ?? (lo === Infinity ? 0 : lo), maxV: vmaxIn ?? (hi === -Infinity ? 1 : hi), cols };
  }, [data, vminIn, vmaxIn]);

  const [tip, setTip] = useState<{ x: number; y: number; below: boolean; text: string } | null>(null);
  const showingTip = !!tip;
  React.useEffect(() => {
    if (!showingTip) return;
    const dismiss = () => setTip(null);
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("resize", dismiss);
    return () => {
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("resize", dismiss);
    };
  }, [showingTip]);

  const cellColor = useCallback(
    (v: number) => {
      const t = clamp01(unitPosition(v,minV,maxV));
      const p = Math.round(t * 100);
      return `color-mix(in srgb, ${colorScale.max} ${p}%, ${colorScale.min})`;
    },
    [colorScale.max, colorScale.min, minV, maxV]
  );

  if (!Number.isFinite(minV) || !Number.isFinite(maxV) || minV > maxV || data.some(r=>!Array.isArray(r))) {
    return <span role="status">{en ? "Invalid scale or matrix" : "Échelle ou matrice incorrecte"}</span>;
  }

  if (!cols) return <span role="status">{en ? "No data" : "Aucune donnée"}</span>;

  return (
    <div className={className} style={{ position: "relative", display: "inline-block", maxWidth: "100%" }}>
      <div style={{ overflow: "auto", maxWidth: "100%" }}>
        <table style={{ borderCollapse: "separate", borderSpacing: 2, fontSize: 12 }}>
          <thead>
            <tr>
              <th style={{ width: 8 }} />
              {Array.from({ length: cols }, (_, j) => (
                <th
                  key={j}
                  style={{
                    padding: "4px 6px",
                    color: "var(--bpm-text-secondary)",
                    fontWeight: 500,
                    textAlign: "center",
                  }}
                >
                  {xLabels[j] ?? ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                <th
                  style={{
                    padding: "4px 8px 4px 0",
                    textAlign: "right",
                    color: "var(--bpm-text-secondary)",
                    fontWeight: 500,
                    whiteSpace: "nowrap",
                  }}
                >
                  {yLabels[i] ?? ""}
                </th>
                {Array.from({ length: cols }, (_, j) => {
                  const v = row[j];
                  const num = v ?? NaN;
                  const bg = Number.isFinite(num) ? cellColor(num) : "var(--bpm-bg-secondary)";
                  const judgment = judgeCell(num);
                  const judged = judgment && judgment.level.status !== "abstain" && judgment.level.status !== "neutral";
                  const measured = Number.isFinite(num);
                  const text = [
                    yLabels[i] || i + 1,
                    xLabels[j] || j + 1,
                    measured ? num : en ? "No data" : "Sans donnée",
                    ...(judgment ? [judgmentLabel(judgment, {locale: en ? "en" : "fr", language: en ? "en" : "fr"})] : []),
                  ].join(" · ");
                  const describe = (event: React.SyntheticEvent<HTMLElement>) => {
                    const r = event.currentTarget.getBoundingClientRect();
                    const below = r.top < 96;
                    setTip({ x: r.left + r.width / 2, y: below ? r.bottom + 8 : r.top - 8, below, text });
                  };
                  // Read-only cells still expose their reading on hover and focus.
                  const Cell = measured ? "button" : "span";
                  return (
                    <td key={j}>
                      <Cell
                        aria-label={text}
                        data-judgment={judgment ? judgment.level.status : undefined}
                        data-abnormal={judgment?.anomaly?.status === "abnormal" ? "true" : undefined}
                        {...(Cell === "button"
                          ? { type: "button" as const, onClick: (e: React.MouseEvent<HTMLButtonElement>) => onCellClick ? onCellClick(i, j, num) : describe(e) }
                          : { role: "img" })}
                        onMouseEnter={describe}
                        onMouseLeave={() => setTip(null)}
                        onFocus={describe}
                        onBlur={() => setTip(null)}
                        onKeyDown={event => { if (event.key === "Escape") setTip(null); }}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxSizing: "border-box",
                          minWidth: 44,
                          height: 32,
                          border: judged
                            ? `2px solid ${judgmentColor(judgment)}`
                            : "1px solid var(--bpm-border)",
                          borderRadius: "var(--bpm-radius-sm)",
                          background: bg,
                          ...(judgment?.anomaly?.status === "abnormal"
                            ? { boxShadow: `0 0 0 2px ${judgmentColor(judgment)} inset` }
                            : {}),
                          color: "var(--bpm-text-primary)",
                          cursor: measured ? onCellClick ? "pointer" : "help" : "default",
                          fontSize: 12, opacity: 1,
                          padding: 0,
                          margin: 0,
                        }}
                      >
                        {showValues && <span style={{ background: "var(--bpm-surface, white)", color: "var(--bpm-text-primary, black)",
                          borderRadius: 3, padding: "1px 4px", fontVariantNumeric: "tabular-nums" }}>
                          {Number.isFinite(num) ? String(num) : "—"}
                        </span>}
                      </Cell>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {tip ? (
        <div
          role="tooltip"
          style={{
            position: "fixed",
            left: `clamp(min(9rem, 50vw), ${tip.x}px, max(50vw, 100vw - 9rem))`,
            top: tip.y,
            transform: tip.below ? "translateX(-50%)" : "translate(-50%, -100%)",
            boxSizing: "border-box",
            width: "max-content",
            maxWidth: "min(17rem, 100vw - 1rem)",
            overflowWrap: "anywhere",
            pointerEvents: "none",
            zIndex: 50,
            padding: "6px 10px",
            borderRadius: "var(--bpm-radius-sm)",
            background: "var(--bpm-text-primary)",
            color: "var(--bpm-surface)",
            fontSize: 11,
            boxShadow: "var(--bpm-shadow-sm)",
          }}
        >
          {tip.text}
        </div>
      ) : null}
    </div>
  );
}
