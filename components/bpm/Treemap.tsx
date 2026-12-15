"use client";

import React, { useMemo } from "react";
import {
  interpret,
  judgmentColor,
  judgmentLabel,
  type InterpretContext,
} from "./interpret";

/**
 * @component bpm.treemap
 * @description Visualisation treemap (carte de chaleur hiérarchique) en SVG avec algorithme squarify.
 * @example
 * bpm.treemap({ data: [{ name: "A", value: 50 }, { name: "B", value: 30 }], width: 400, height: 300 })
 *
 * @param {object} props
 * @param {TreemapItem[]} props.data - Données à afficher (name, value, fill optionnel). Obligatoire.
 * @param {number} [props.width=400] - Largeur du SVG en pixels. Optionnel.
 * @param {number} [props.height=280] - Hauteur du SVG en pixels. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {InterpretContext} [props.context] - Contexte de jugement par tuile : chaque cellule est jugée vs le repère (contour coloré par le verdict hors zone neutre, data-judgment par tuile). Optionnel.
 *
 * @associated bpm.heatmap, bpm.pieChart, bpm.sunburst
 */
export interface TreemapItem {
  name: string;
  value: number;
  fill?: string;
}

/**
 * @component bpm.treemap
 * @description Carte arborescente (treemap) pour données hiérarchiques.
 */
export interface TreemapProps {
  data: TreemapItem[];
  width?: number;
  height?: number;
  className?: string;
  /** Contexte de jugement { reference, direction } : chaque tuile est jugée individuellement par interpret vs le repère (contour coloré par le verdict hors zone neutre, data-judgment par tuile). Pas de verdict agrégé : un total de tuiles hétérogènes n'a pas de jugement unique. Additif : sans context, rendu inchangé. */
  context?: InterpretContext;
}

interface Cell extends TreemapItem {
  x: number;
  y: number;
  w: number;
  h: number;
}

function worst(values: number[], shortSide: number): number {
  const s = values.reduce((a, b) => a + b, 0);
  if (s <= 0) return Infinity;
  const mx = Math.max(...values);
  const mn = Math.min(...values);
  const s2 = s * s;
  return Math.max((shortSide * mx) / s2, s2 / (shortSide * mn));
}

function squarify(
  children: TreemapItem[],
  x: number,
  y: number,
  w: number,
  h: number,
): Cell[] {
  const rows: TreemapItem[] = children.filter((c) => c.value > 0);
  const total = rows.reduce((s, c) => s + c.value, 0);
  if (total <= 0 || rows.length === 0) return [];

  const rects: Cell[] = [];
  let remaining = rows;
  let rx = x;
  let ry = y;
  let rw = w;
  let rh = h;
  let sumRest = total;

  while (remaining.length > 0) {
    const horiz = rw >= rh;
    const short = horiz ? rh : rw;
    const row: TreemapItem[] = [];
    let rowSum = 0;

    for (let i = 0; i < remaining.length; i++) {
      const next = remaining[i];
      const testRow = [...row, next];
      const testSum = rowSum + next.value;
      const testVals = testRow.map((t) => t.value);
      const wShort = short * (testSum / sumRest);
      const worstTest = worst(testVals, wShort);
      const worstCur =
        row.length > 0 ? worst(row.map((t) => t.value), short * (rowSum / sumRest)) : 0;
      if (row.length > 0 && worstTest > worstCur) break;
      row.push(next);
      rowSum = testSum;
    }

    const rTotal = row.reduce((s, t) => s + t.value, 0);
    const share = rTotal / sumRest;

    if (horiz) {
      const rowH = rh * share;
      let cx = rx;
      for (const t of row) {
        const cw = rw * (t.value / rTotal);
        rects.push({
          ...t,
          x: cx,
          y: ry,
          w: cw,
          h: rowH,
        });
        cx += cw;
      }
      ry += rowH;
      rh -= rowH;
    } else {
      const rowW = rw * share;
      let cy = ry;
      for (const t of row) {
        const ch = rh * (t.value / rTotal);
        rects.push({
          ...t,
          x: rx,
          y: cy,
          w: rowW,
          h: ch,
        });
        cy += ch;
      }
      rx += rowW;
      rw -= rowW;
    }

    remaining = remaining.slice(row.length);
    sumRest -= rTotal;
  }

  return rects;
}

export function Treemap({
  data,
  width = 400,
  height = 280,
  className = "",
  context,
}: TreemapProps) {
  const cells = useMemo(
    () => squarify(data, 0, 0, width, height),
    [data, width, height],
  );

  const assessments = context ? cells.map(c => interpret(c.value, context)) : [];
  const unavailable = assessments.find(j => j.level.status === "abstain");
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`} width={width}
      height={height}
      className={className}
      style={{ maxWidth: "100%", height: "auto", background: "var(--bpm-bg-secondary)", borderRadius: "var(--bpm-radius)" }}
      role="img"
      aria-label={unavailable ? "Treemap — " + judgmentLabel(unavailable) : "Treemap"}
    >
      {cells.map((c, i) => {
        const j = assessments[i];
        const judged = j && j.level.status !== "abstain" && j.level.status !== "neutral";
        return (
        <g key={i} data-judgment={j ? j.level.status : undefined}>
          {j?.level.status === "abstain" && <title>{`${c.name} — ${judgmentLabel(j)}`}</title>}
          <rect
            x={c.x + 1}
            y={c.y + 1}
            width={Math.max(0, c.w - 2)}
            height={Math.max(0, c.h - 2)}
            fill={c.fill ?? "var(--bpm-accent-soft)"}
            stroke={judged ? judgmentColor(j) : "var(--bpm-border)"}
            strokeWidth={judged ? 2 : 1}
          />
          {c.w > 48 && c.h > 22 && (
            <text
              x={c.x + 6}
              y={c.y + 16}
              fontSize={11}
              fill="var(--bpm-text-primary)"
              style={{ pointerEvents: "none" }}
            >
              {c.name}
            </text>
          )}
        </g>
        );
      })}
    </svg>
  );
}
