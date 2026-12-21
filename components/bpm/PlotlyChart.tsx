"use client";
import React from "react";

/**
 * @component bpm.plotlyChart
 * @description Graphique local portable pour traces Plotly bar, line et scatter déjà fournies.
 * @example
 * bpm.plotlyChart({ data: [{ type: "bar", x: ["A", "B"], y: [10, 20] }], height: 400 })
 *
 * @param {object} props
 * @param {object[]} [props.data] - Tableau de traces Plotly locales bornées. Optionnel.
 * @param {object} [props.layout] - Titre de mise en page. Optionnel.
 * @param {object} [props.config] - Réservé à la compatibilité ascendante. Optionnel.
 * @param {number} [props.height=400] - Hauteur en pixels. Optionnel.
 * @param {number|string} [props.width="100%"] - Largeur. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {string} [props.iframeSrc] - URL iframe (compatibilité ascendante). Optionnel.
 *
 * @parent bpm.panel, bpm.card, bpm.tabs
 * @associated bpm.metric, bpm.selectbox, bpm.dateRangePicker
 */
export interface PlotlyChartProps {
  /** PARENT: bpm.panel | bpm.card | bpm.tabs (contenu onglet). INTERDIT: données vides [] passées à data — utiliser chartsReady guard. ASSOCIÉ: bpm.metric (contexte chiffre), bpm.selectbox (filtre période), bpm.dateRangePicker. */
  /** Tableau de traces Plotly (ex. [{type:'bar', x:[], y:[]}]). Obligatoire. */
  data?: object[];
  /** Config layout Plotly (title, xaxis, yaxis, etc.). */
  layout?: object;
  /** Config Plotly (responsive, displayModeBar, etc.). */
  config?: object;
  /** Hauteur en pixels. Default: 400. */
  height?: number;
  width?: number | string;
  className?: string;
  iframeSrc?: string; // compatibilité ascendante
}

type LocalTrace = {
  type?: "line" | "scatter" | "bar" | string;
  mode?: string;
  name?: string;
  x?: unknown[];
  y?: unknown[];
  line?: { color?: string };
  marker?: { color?: string };
};

const palette = ["#2563eb", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444"];

function safeTraces(data: object[]) {
  return data.flatMap((raw, traceIndex) => {
    const trace = raw as LocalTrace;
    if (!Array.isArray(trace.x) || !Array.isArray(trace.y) || trace.x.length !== trace.y.length)
      return [];
    const points = trace.y.map((value, index) => ({
      label: String(trace.x?.[index] ?? ""),
      value: typeof value === "number" ? value : Number(value),
    }));
    if (!points.length || points.some(({ value }) => !Number.isFinite(value))) return [];
    return [{
      type: trace.type === "bar" ? "bar" : trace.type === "scatter" ? "scatter" : "line",
      name: trace.name || `Série ${traceIndex + 1}`,
      color: trace.line?.color || trace.marker?.color || palette[traceIndex % palette.length],
      points,
    }];
  });
}

export function PlotlyChart(props: PlotlyChartProps) {
  const {
    data,
    layout,
    config,
    height = 380,
    width = "100%",
    className = "",
    iframeSrc,
  } = props;

  const w = typeof width === "number" ? width + "px" : width;
  const h = typeof height === "number" ? height + "px" : height;

  // Compatibilité ascendante : si iframeSrc fourni
  if (iframeSrc) {
    return (
      <iframe
        src={iframeSrc}
        title="Plotly"
        className={"bpm-plotly " + className}
        style={{
          width: w,
          height: h,
          border: 0,
          borderRadius: "var(--bpm-radius)",
          background: "var(--bpm-bg-secondary)",
        }}
      />
    );
  }

  const traces = safeTraces(Array.isArray(data) ? data : []);
  if (!traces.length) {
    return (
      <div
        className={"bpm-plotly-wrapper " + className}
        style={{
          width: w,
          height: h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--bpm-text-secondary)",
          fontSize: "var(--bpm-font-size-base)",
          background: "var(--bpm-bg-secondary)",
          borderRadius: "var(--bpm-radius)",
        }}
      >
        Aucune donnée à afficher
      </div>
    );
  }

  const values = traces.flatMap((trace) => trace.points.map(({ value }) => value));
  const min = Math.min(0, ...values), max = Math.max(0, ...values), span = max - min || 1;
  const longest = Math.max(...traces.map((trace) => trace.points.length));
  const x = (index: number) => 52 + (longest <= 1 ? 0 : (index * 316) / (longest - 1));
  const y = (value: number) => 18 + ((max - value) * 188) / span;
  const title = typeof (layout as { title?: unknown } | undefined)?.title === "string"
    ? String((layout as { title: string }).title)
    : typeof (layout as { title?: { text?: unknown } } | undefined)?.title?.text === "string"
      ? String((layout as { title: { text: string } }).title.text)
      : "Graphique";

  return <figure className={"bpm-plotly-wrapper " + className} style={{ width: w, margin: 0 }}>
    <svg viewBox="0 0 400 240" role="img" aria-label={title} style={{ width: "100%", height: h }}>
      <title>{title}</title>
      <line x1="52" y1={y(0)} x2="376" y2={y(0)} stroke="currentColor" opacity="0.35" />
      <line x1="52" y1="18" x2="52" y2="206" stroke="currentColor" opacity="0.35" />
      {traces.map((trace, traceIndex) => trace.type === "bar"
        ? trace.points.map((point, index) => {
            const width = Math.max(4, 240 / Math.max(longest, 1) / Math.max(traces.length, 1));
            const left = x(index) - width / 2 + traceIndex * width - ((traces.length - 1) * width) / 2;
            return <rect key={`${traceIndex}-${index}`} x={left} y={Math.min(y(point.value), y(0))}
              width={width} height={Math.max(1, Math.abs(y(point.value) - y(0)))} fill={trace.color}>
              <title>{`${point.label} · ${point.value}`}</title>
            </rect>;
          })
        : <g key={traceIndex}>
            {trace.type === "line" && <polyline fill="none" stroke={trace.color} strokeWidth="3"
              points={trace.points.map((point, index) => `${x(index)},${y(point.value)}`).join(" ")} />}
            {trace.points.map((point, index) => <circle key={index} cx={x(index)} cy={y(point.value)} r="4" fill={trace.color}>
              <title>{`${point.label} · ${point.value}`}</title>
            </circle>)}
          </g>)}
    </svg>
    <figcaption style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", fontSize: "0.875rem" }}>
      {traces.map((trace) => <span key={trace.name}><span aria-hidden="true" style={{ color: trace.color }}>●</span> {trace.name}</span>)}
    </figcaption>
  </figure>;
}
