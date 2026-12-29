"use client";

import React from "react";
import { useBpmLocale } from "./i18n";

export interface FunnelStage {
  label: string;
  value: number;
}

/**
 * @component bpm.funnelChart
 * @description Graphique en entonnoir (tunnel de conversion).
 */
export interface FunnelChartProps {
  stages: FunnelStage[];
  showPercentage?: boolean;
  horizontal?: boolean;
  className?: string;
}

/**
 * @component bpm.funnelChart
 * @description Graphique en entonnoir pour visualiser les étapes d'un processus de conversion avec pourcentages.
 * @example
 * bpm.funnelChart({ stages: [{ label: "Visiteurs", value: 1000 }, { label: "Leads", value: 200 }], showPercentage: true })
 *
 * @param {object} props
 * @param {FunnelStage[]} props.stages - Étapes {label, value}. Obligatoire.
 * @param {boolean} [props.showPercentage=false] - Affiche les pourcentages. Optionnel.
 * @param {boolean} [props.horizontal=false] - Orientation horizontale. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.barChart, bpm.metric
 */
export function FunnelChart({
  stages,
  showPercentage = false,
  horizontal = false,
  className = "",
}: FunnelChartProps) {
  const en = useBpmLocale() === "en";
  const first = stages[0]?.value;
  let maximum = 0;
  for (const stage of stages) {
    if (!stage || !Number.isFinite(stage.value) || stage.value < 0) {
      return <div className={className} role="status">{en ? "Invalid stage count" : "Effectif d’étape incorrect"}</div>;
    }
    maximum = Math.max(maximum, stage.value);
  }
  if (!stages.length) return <div className={className} role="status">{en ? "No data" : "Aucune donnée"}</div>;
  // Stages overlap: a subscriber is also a visitor. Never add their counts.
  const rate = new Intl.NumberFormat(en ? "en-US" : "fr-FR", { style: "percent", maximumFractionDigits: 1 });
  return (
    <div className={className} style={{ maxWidth: "100%", color: "var(--bpm-text-primary)", fontVariantNumeric: "tabular-nums" }}>
      {showPercentage && <div style={{ fontSize: 13, marginBottom: 8, overflowWrap: "anywhere" }}>
        {first > 0 ? (en ? "Conversion from " : "Conversion depuis ") + stages[0].label + " · " + first :
          en ? "No rate available · initial count is zero" : "Taux indisponible · effectif initial nul"}
      </div>}
      <ol style={{ display: "flex", flexDirection: horizontal ? "row" : "column", gap: 12, margin: 0,
        listStyle: "none", padding: 0, overflowX: "auto" }}>
        {stages.map(({label,value}, i) => {
          const fraction = first > 0 ? value / first : NaN;
          return (
            <li key={i} style={{ flex: horizontal ? "1 0 8rem" : undefined, minWidth: 0 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "2px 10px", fontSize: 14 }}>
                <span style={{ flex: "1 1 auto", overflowWrap: "anywhere" }}>{label}</span>
                <strong style={{overflowWrap:"anywhere"}}>{value}</strong>
                {showPercentage && <span style={{overflowWrap:"anywhere"}}>{Number.isFinite(fraction) ? rate.format(fraction) : "—"}</span>}
              </div>
              <div aria-hidden="true" style={{ background:"var(--bpm-border)", marginTop:5, borderRadius:3, overflow:"hidden" }}>
                <div style={{ height:9, margin:"0 auto", background:"var(--bpm-accent)", width:(maximum ? value/maximum*100 : 0)+"%" }} />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
