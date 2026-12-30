# bpm.pivotTable

Pivot table with aggregation, totals, sorting and heatmap. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Tableau croisé dynamique avec agrégation (sum, avg, count, min, max), tri et heatmap.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.pivotTable({ data: rows, rowKey: "region", colKey: "produit", valueKey: "ventes", agg: "sum" })
```

## Props

A star marks a required prop.

```ts
data*: Record<string, unknown>[]
  rowKey*: string
  colKey*: string
  valueKey*: string
  agg?: PivotAgg
  className?: string
```

## Types

```ts
type PivotAgg = "sum" | "avg" | "count" | "min" | "max";
```

## When to use it

Croiser une mesure agrégée selon deux dimensions (somme/moyenne/compte par ligne × colonne) : analyse multidimensionnelle, totaux par segment.

Avoid: Liste d'entités non agrégées (bpm.table) ou exploration libre tri/recherche/export (bpm.dataExplorer).

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.heatmap](https://blueprint-modular.com/composants/heatmap.md) · [bpm.exportButton](https://blueprint-modular.com/composants/exportbutton.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.dataExplorer](https://blueprint-modular.com/composants/dataexplorer.md)

[Live demo](https://blueprint-modular.com/composants/pivottable) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
