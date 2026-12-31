# bpm.plotlyChart

Plotly chart. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphique Plotly (iframe ou placeholder).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.plotlyChart({ data: [{ type: "bar", x: ["A", "B"], y: [10, 20] }], height: 400 })
```

## Props

A star marks a required prop.

```ts
data?: object[]  — Tableau de traces Plotly (ex. [{type:'bar', x:[], y:[]}]). Obligatoire.
  layout?: object  — Config layout Plotly (title, xaxis, yaxis, etc.).
  config?: object  — Config Plotly (responsive, displayModeBar, etc.).
  height?: number  — Hauteur en pixels. Default: 400.
  width?: number | string
  className?: string
  iframeSrc?: string
```

## When to use it

Afficher les graphiques des applications Next générées avec une trace Plotly adaptée à la mesure, par exemple une courbe pour une tendance ou des barres pour des catégories.

Avoid: Pour une valeur de synthèse isolée, employer bpm.metric.

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.dateRangePicker](https://blueprint-modular.com/composants/daterangepicker.md) · [bpm.dataExplorer](https://blueprint-modular.com/composants/dataexplorer.md) · [bpm.selectbox](https://blueprint-modular.com/composants/selectbox.md)

[Live demo](https://blueprint-modular.com/composants/plotlychart) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
