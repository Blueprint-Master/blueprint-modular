# bpm.metricRow

Row of KPI metrics for dashboards. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Ligne horizontale de KPIs (bpm.metric) pour tableaux de bord et résumés chiffrés.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.metricRow({ children: <> {bpm.metric({ label: "CA", value: "142 500 €" })} {bpm.metric({ label: "Marge", value: "28%" })} </> })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
  className?: string
```

## When to use it

Aligner plusieurs KPI scalaires de même rang en tête de tableau de bord : une rangée de bpm.metric lus ensemble.

Avoid: Une seule mesure (bpm.metric seul) ou des éléments hétérogènes de poids visuel inégal (bpm.grid, bpm.column).

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md) · [bpm.card](https://blueprint-modular.com/composants/card.md)

## Field use

Referenced in 89 generated applications, 85 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/metricrow) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
