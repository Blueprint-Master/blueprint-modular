# bpm.altairChart

Altair / Vega-Lite chart. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphique Altair / Vega-Lite.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.altairChart({ iframeSrc: "/charts/ventes.html", height: 400 })
```

## Props

A star marks a required prop.

```ts
spec?: Record<string, unknown>  — Spécification Vega-Lite / Altair (JSON). À fournir côté app.
  iframeSrc?: string  — Ou URL d'un fichier JSON ou d'une vue compilée.
  width?: number | string
  height?: number | string
  className?: string
```

## When to use it

Visualisation déclarative Vega-Lite : exploration de specs complexes (facettes, encodages multiples).

Avoid: Graphiques standards des apps générées (bpm.plotlyChart, imposé par les règles).

## Related

[bpm.dataExplorer](https://blueprint-modular.com/composants/dataexplorer.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.plotlyChart](https://blueprint-modular.com/composants/plotlychart.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md) · [bpm.barChart](https://blueprint-modular.com/composants/barchart.md)

[Live demo](https://blueprint-modular.com/composants/altairchart) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
