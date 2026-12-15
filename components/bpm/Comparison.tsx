"use client";

import React, { useMemo } from "react";
import { readMeasure, measureTitle } from "./data-values";
import { useBpmLocale } from "./i18n";
import { interpret, judgmentColor, judgmentLabel, type InterpretContext } from "./interpret";

/**
 * @component bpm.comparison
 * @description Tableau de comparaison multi-items.
 */
export interface ComparisonProps {
  items: Record<string, unknown>[];
  dimensions: string[];
  labels?: Record<string, string>;
  highlightBest?: boolean;
  className?: string;
  /** Contextes de jugement PAR DIMENSION { dim: { reference, direction } } : chaque cellule de la dimension est jugée par interpret — valeur colorée par le verdict, écart au repère en title, data-judgment par cellule. Additif : sans contexts, rendu inchangé. */
  contexts?: Record<string, InterpretContext>;
}

/**
 * @component bpm.comparison
 * @description Tableau de comparaison multi-critères avec mise en évidence optionnelle des meilleures valeurs.
 * @example
 * bpm.comparison({ items: [{ prix: 100 }, { prix: 80 }], dimensions: ["prix"], highlightBest: true })
 *
 * @param {object} props
 * @param {Record<string, unknown>[]} props.items - Objets à comparer. Obligatoire.
 * @param {string[]} props.dimensions - Clés des critères de comparaison. Obligatoire.
 * @param {Record<string, string>} [props.labels] - Labels personnalisés pour les dimensions. Optionnel.
 * @param {boolean} [props.highlightBest=true] - Met en évidence les meilleures valeurs. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {Record<string, InterpretContext>} [props.contexts] - Contextes de jugement par dimension : cellules jugées vs repère. Optionnel.
 *
 * @associated bpm.table, bpm.metric
 */
export function Comparison({
  items,
  dimensions,
  labels,
  highlightBest = true,
  className = "",
  contexts,
}: ComparisonProps) {
  const locale = useBpmLocale();
  const best = useMemo(() => {
    const m = new Map<string, number>();
    if (!highlightBest) return m;
    for (const d of dimensions) {
      const ctx = contexts?.[d];
      if (ctx && interpret(ctx.reference, ctx).level.status === "abstain") continue;
      const lower = contexts?.[d]?.direction === "lower_is_better";
      let bestValue = lower ? Infinity : -Infinity;
      let bestIndex = -1;
      items.forEach((it, i) => {
        const n = readMeasure(it[d], !!contexts?.[d], true);
        if (n != null && (lower ? n < bestValue : n > bestValue)) {
          bestValue = n;
          bestIndex = i;
        }
      });
      if (bestIndex >= 0) m.set(d, bestIndex);
    }
    return m;
  }, [items, dimensions, highlightBest, contexts]);

  return (
    <div className={className} style={{ overflow: "auto" }}>
      <table
        style={{
          borderCollapse: "collapse",
          width: "100%",
          fontSize: "var(--bpm-font-size-base)",
        }}
      >
        <thead>
          <tr>
            <th
              style={{
                textAlign: "left",
                padding: "10px 12px",
                borderBottom: "2px solid var(--bpm-border-strong)",
                color: "var(--bpm-text-primary)",
                background: "var(--bpm-bg-tertiary)",
              }}
            >
              #
            </th>
            {dimensions.map((d) => (
              <th
                key={d}
                style={{
                  textAlign: "right",
                  padding: "10px 12px",
                  borderBottom: "2px solid var(--bpm-border-strong)",
                  color: "var(--bpm-text-primary)",
                  background: "var(--bpm-bg-tertiary)",
                }}
              >
                {labels?.[d] ?? d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((it, rowI) => (
            <tr key={rowI}>
              <td
                style={{
                  padding: "10px 12px",
                  borderBottom: "1px solid var(--bpm-border)",
                  color: "var(--bpm-text-primary)",
                  fontWeight: 600,
                }}
              >
                {rowI + 1}
              </td>
              {dimensions.map((d) => {
                const raw = it[d];
                const n = readMeasure(raw, !!contexts?.[d], true);
                const isBest = highlightBest && best.get(d) === rowI && n != null;
                const ctx = contexts?.[d];
                const judgment = ctx && n != null ? interpret(n, ctx) : null;
                return (
                  <td
                    key={d}
                    data-judgment={judgment ? judgment.level.status : undefined}
                    title={
                      ctx && judgment && judgment.level.status !== "abstain" && n != null
                        ? measureTitle(judgment.level.difference, ctx.reference, locale)
                        : undefined
                    }
                    style={{
                      padding: "10px 12px",
                      borderBottom: "1px solid var(--bpm-border)",
                      textAlign: "right",
                      background: isBest ? "var(--bpm-success-soft)" : "transparent",
                      color: judgment
                        ? judgmentColor(judgment)
                        : isBest
                          ? "var(--bpm-success-text)"
                          : "var(--bpm-text-primary)",
                      fontWeight: isBest ? 700 : judgment && judgment.level.status === "unfavorable" ? 600 : 400,
                    }}
                  >
                    {n != null ? String(raw) : String(raw ?? "—")}
                    {judgment?.level.status === "abstain" && <small> · {judgmentLabel(judgment, {locale})}</small>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
