"use client";

import React from "react";
import { PlotlyChart } from "./PlotlyChart";

/**
 * @component bpm.altairChart
 * @description Graphique Altair / Vega-Lite.
 */
export interface AltairChartProps {
  /** Spécification Vega-Lite / Altair (JSON). À fournir côté app. */
  spec?: Record<string, unknown>;
  /** Ou URL d'un fichier JSON ou d'une vue compilée. */
  iframeSrc?: string;
  width?: number | string;
  height?: number | string;
  className?: string;
}

type Encoding = { field?: unknown; type?: unknown };
type RestrictedSpec = {
  title?: unknown;
  mark?: unknown;
  data?: unknown;
  encoding?: unknown;
};

const plainObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value);

function restrictedTrace(spec: Record<string, unknown>) {
  const source = spec as RestrictedSpec;
  if (Object.keys(spec).some((key) => !["title", "mark", "data", "encoding"].includes(key))) return null;
  if (!plainObject(source.data) || Object.keys(source.data).some((key) => key !== "values") ||
      !Array.isArray(source.data.values) || source.data.values.length < 2 || source.data.values.length > 30 ||
      !plainObject(source.encoding) || Object.keys(source.encoding).some((key) => !["x", "y"].includes(key))) return null;
  const x = source.encoding.x as Encoding, y = source.encoding.y as Encoding;
  if (!plainObject(x) || !plainObject(y) ||
      Object.keys(x).some((key) => !["field", "type"].includes(key)) ||
      Object.keys(y).some((key) => !["field", "type"].includes(key)) ||
      typeof x.field !== "string" || typeof y.field !== "string" || x.field === y.field ||
      !/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(x.field) || !/^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(y.field) ||
      !["nominal", "ordinal"].includes(String(x.type)) || y.type !== "quantitative") return null;
  const xField = x.field as string, yField = y.field as string;
  const mark = source.mark === "point" ? "scatter" : source.mark;
  if (!new Set(["bar", "line", "scatter"]).has(String(mark))) return null;
  const rows = source.data.values as unknown[];
  const points = rows.map((row) => {
    if (!plainObject(row) || Object.keys(row).some((key) => ![xField, yField].includes(key))) return null;
    const label = row[xField], value = row[yField];
    if (typeof label !== "string" || !label.trim() || [...label].length > 60 || /\p{Cc}/u.test(label) ||
        typeof value !== "number" || !Number.isFinite(value) || Math.abs(value) > 1e9) return null;
    return { label: label.trim(), value };
  });
  if (points.some((point) => point === null)) return null;
  const labels = points.map((point) => point!.label.normalize("NFC").toLocaleLowerCase());
  if (new Set(labels).size !== labels.length) return null;
  const title = typeof source.title === "string" && source.title.trim() && [...source.title].length <= 80
    ? source.title.trim() : "Graphique Altair";
  return {
    title,
    trace: {
      type: mark,
      ...(mark === "line" ? { mode: "lines+markers" } : mark === "scatter" ? { mode: "markers" } : {}),
      x: points.map((point) => point!.label),
      y: points.map((point) => point!.value),
      name: title,
    },
  };
}

/**
 * @component bpm.altairChart
 * @description Conteneur pour graphiques Vega-Lite / Altair via spécification JSON ou iframe externe.
 * @example
 * bpm.altairChart({ iframeSrc: "/charts/ventes.html", height: 400 })
 *
 * @param {object} props
 * @param {object} [props.spec] - Spécification Vega-Lite / Altair en JSON. Optionnel.
 * @param {string} [props.iframeSrc] - URL d'un fichier JSON ou vue compilée. Optionnel.
 * @param {number|string} [props.width="100%"] - Largeur du graphique. Optionnel.
 * @param {number|string} [props.height=400] - Hauteur du graphique. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.plotlyChart, bpm.lineChart, bpm.barChart
 * @parent bpm.card, bpm.grid
 * @forbidden Graphique simple — utiliser bpm.lineChart/barChart
 */
export function AltairChart({
  spec,
  iframeSrc,
  width = "100%",
  height = 400,
  className = "",
}: AltairChartProps) {
  const w = typeof width === "number" ? `${width}px` : width;
  const h = typeof height === "number" ? `${height}px` : height;

  if (iframeSrc) {
    return (
      <iframe
        src={iframeSrc}
        title="Graphique Altair"
        sandbox=""
        referrerPolicy="no-referrer"
        loading="lazy"
        className={"bpm-altair-iframe border-0 rounded-lg " + className}
        style={{ width: w, height: h, background: "var(--bpm-bg-secondary)" }}
      />
    );
  }

  const local = spec && restrictedTrace(spec);
  if (local) {
    return <PlotlyChart
      data={[local.trace]}
      layout={{ title: { text: local.title } }}
      config={{ displayModeBar: false, responsive: true }}
      width={width}
      height={typeof height === "number" ? height : 400}
      className={"bpm-altair-local " + className}
    />;
  }

  return (
    <div
      className={"bpm-altair-placeholder flex items-center justify-center rounded-lg border " + className}
      style={{
        width: w,
        height: h,
        borderColor: "var(--bpm-border)",
        background: "var(--bpm-bg-secondary)",
        color: "var(--bpm-text-secondary)",
      }}
    >
      <p className="text-sm text-center px-4" role="status" data-status="abstain">
        Spécification locale absente ou hors du sous-ensemble pris en charge.
      </p>
    </div>
  );
}
