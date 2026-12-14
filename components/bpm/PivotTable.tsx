"use client";

import { Measures, readMeasure } from "./data-values";
import React, { useMemo, useState } from "react";

export type PivotAgg = "sum" | "avg" | "count" | "min" | "max";

/**
 * @component bpm.pivotTable
 * @description Tableau croisé dynamique avec agrégation (sum, avg, count, min, max), tri et heatmap.
 * @example
 * bpm.pivotTable({ data: rows, rowKey: "region", colKey: "produit", valueKey: "ventes", agg: "sum" })
 *
 * @param {object} props
 * @param {Record<string, unknown>[]} props.data - Données source. Obligatoire.
 * @param {string} props.rowKey - Clé pour les lignes. Obligatoire.
 * @param {string} props.colKey - Clé pour les colonnes. Obligatoire.
 * @param {string} props.valueKey - Clé pour les valeurs à agréger. Obligatoire.
 * @param {"sum"|"avg"|"count"|"min"|"max"} [props.agg="sum"] - Fonction d'agrégation. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.table, bpm.dataExplorer, bpm.heatmap
 */
export interface PivotTableProps {
  data: Record<string, unknown>[];
  rowKey: string;
  colKey: string;
  valueKey: string;
  agg?: PivotAgg;
  className?: string;
}

function display(value: number | null | undefined, agg: PivotAgg) {
  if (value == null) return "—";
  return agg === "avg" ? value.toFixed(2) : String(value);
}

function descending(a: number | null | undefined, b: number | null | undefined) {
  if (a == null || b == null) return a == null ? (b == null ? 0 : 1) : -1;
  return b - a;
}

function bucket(map: Map<string, Measures>, key: string) {
  let measures = map.get(key);
  if (!measures) {
    measures = new Measures();
    map.set(key, measures);
  }
  return measures;
}

export function PivotTable({
  data,
  rowKey,
  colKey,
  valueKey,
  agg = "sum",
  className = "",
}: PivotTableProps) {
  const [sortRowDim, setSortRowDim] = useState<"row" | "none">("none");
  const [sortColDim, setSortColDim] = useState<"col" | "none">("none");

  const empty = agg === "sum" || agg === "count" ? 0 : null;
  const { matrix, rowTotals, colTotals, grand, maxCell } = useMemo(() => {
    const byRow = new Map<string, Measures>();
    const byCol = new Map<string, Measures>();
    const all = new Measures();
    const matrix = new Map<string, Map<string, Measures>>();

    for (const row of data) {
      const rk = String(row[rowKey] ?? "");
      const ck = String(row[colKey] ?? "");
      const r = bucket(byRow, rk);
      const c = bucket(byCol, ck);
      const value = agg === "count" ? 1 : readMeasure(row[valueKey], true, true);
      if (value == null) continue;
      if (!matrix.has(rk)) matrix.set(rk, new Map());
      bucket(matrix.get(rk)!, ck).add(value);
      r.add(value);
      c.add(value);
      all.add(value);
    }

    // Pivot sums and counts keep their historical empty-group identity.
    // Unknown minima, maxima and means never participate as zero.
    const total = (m: Measures) => m.result("count") === 0 ? empty : m.result(agg);
    const rows = [...byRow.keys()];
    const cols = [...byCol.keys()];
    const rowTotals = new Map(rows.map(k => [k, total(byRow.get(k)!)]));
    const colTotals = new Map(cols.map(k => [k, total(byCol.get(k)!)]));

    let maxCell = 0;
    for (const group of matrix.values()) {
      for (const m of group.values()) maxCell = Math.max(maxCell, Math.abs(m.result(agg) ?? 0));
    }
    return { matrix, rowTotals, colTotals, grand: total(all), maxCell };
  }, [data, rowKey, colKey, valueKey, agg, empty]);

  // Reordering a pivot should not have to read the entire source again.
  const rows = [...rowTotals.keys()];
  const cols = [...colTotals.keys()];
  if (sortRowDim === "row") rows.sort((a, b) => descending(rowTotals.get(a), rowTotals.get(b)));
  if (sortColDim === "col") cols.sort((a, b) => descending(colTotals.get(a), colTotals.get(b)));

  const heat = (v: number) => {
    const t = maxCell > 0 ? Math.min(1, Math.abs(v) / maxCell) : 0;
    return `color-mix(in srgb, var(--bpm-accent-soft) ${Math.round(t * 100)}%, transparent)`;
  };

  const activateHeader = (event: React.KeyboardEvent<HTMLTableCellElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  const thStyle: React.CSSProperties = {
    padding: "8px 10px",
    borderBottom: "2px solid var(--bpm-border-strong)",
    fontSize: 12,
    textAlign: "left",
    color: "var(--bpm-text-secondary)",
    background: "var(--bpm-bg-tertiary)",
    cursor: "pointer",
    userSelect: "none",
  };

  return (
    <div className={className} style={{ overflow: "auto" }}>
      <table
        style={{
          borderCollapse: "collapse",
          width: "100%",
          fontSize: "var(--bpm-font-size-base)",
          color: "var(--bpm-text-primary)",
        }}
      >
        <thead>
          <tr>
            <th
              scope="col"
              style={thStyle}
              tabIndex={0}
              aria-sort={sortRowDim === "row" ? "descending" : undefined}
              onKeyDown={activateHeader}
              onClick={() => setSortRowDim((s) => (s === "row" ? "none" : "row"))}
            >
              {rowKey}
              {sortRowDim === "row" ? " ▼" : ""}
            </th>
            {cols.map((c) => (
              <th
                key={c}
                scope="col"
                tabIndex={0}
                onKeyDown={activateHeader}
                style={thStyle}
                onClick={() => setSortColDim((s) => (s === "col" ? "none" : "col"))}
              >
                {c}
                {sortColDim === "col" ? " ▼" : ""}
              </th>
            ))}
            <th style={{ ...thStyle, cursor: "default" }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r}>
              <td
                style={{
                  padding: "8px 10px",
                  borderBottom: "1px solid var(--bpm-border)",
                  fontWeight: 600,
                  background: "var(--bpm-surface-raised)",
                }}
              >
                {r}
              </td>
              {cols.map((c) => {
                const cell = matrix.get(r)?.get(c);
                const v = cell ? cell.result(agg) : empty;
                return (
                  <td
                    key={c}
                    style={{
                      padding: "8px 10px",
                      borderBottom: "1px solid var(--bpm-border)",
                      background: v == null ? undefined : heat(v),
                      textAlign: "right",
                    }}
                  >
                    {display(v, agg)}
                  </td>
                );
              })}
              <td
                style={{
                  padding: "8px 10px",
                  borderBottom: "1px solid var(--bpm-border)",
                  fontWeight: 600,
                  textAlign: "right",
                  background: "var(--bpm-accent-light)",
                }}
              >
                {display(rowTotals.get(r), agg)}
              </td>
            </tr>
          ))}
          <tr>
            <td
              style={{
                padding: "8px 10px",
                fontWeight: 700,
                background: "var(--bpm-bg-tertiary)",
              }}
            >
              Total
            </td>
            {cols.map((c) => (
              <td
                key={c}
                style={{
                  padding: "8px 10px",
                  fontWeight: 700,
                  textAlign: "right",
                  background: "var(--bpm-bg-tertiary)",
                }}
              >
                {display(colTotals.get(c), agg)}
              </td>
            ))}
            <td
              style={{
                padding: "8px 10px",
                fontWeight: 700,
                textAlign: "right",
                background: "var(--bpm-accent)",
                color: "var(--bpm-accent-contrast)",
              }}
            >
              {display(grand, agg)}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
