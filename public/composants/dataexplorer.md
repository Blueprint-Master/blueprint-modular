# bpm.dataExplorer

Data explorer with search, sorting, pagination and CSV export. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Explorateur de données (table, recherche, tri, pagination, export CSV).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.dataExplorer({ data: [{ mois: "Mai", ventes: 20 }], searchable: true })
```

## Props

A star marks a required prop.

```ts
mode?: "classic" | "analytics"  — classique (optionnel) | analytics (requis)
  data*: Record<string, unknown>[]
  columns?: ColumnDef[] | ExplorerAnalyticsColumn[]  — classique (optionnel) | analytics (requis)
  title?: string  — classique (optionnel)
  searchable?: boolean  — classique (optionnel)
  exportable?: boolean  — classique (optionnel)
  pageSize?: number  — classique (optionnel)
  className?: string
  chartConfig?: { type: "bar" | "line" | "pie"; xKey: string; yKey: string }  — analytics (optionnel)
  onFilter?: (filtered: Record<string, unknown>[]) => void  — analytics (optionnel)
```

## Types

```ts
interface ColumnDef {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "badge";
  sortable?: boolean;
  filterable?: boolean;
}
interface ExplorerAnalyticsColumn {
  key: string;
  label: string;
  type: "string" | "number" | "date" | "enum";
  enumValues?: string[];
}
```

## When to use it

Exploration autonome d'une collection : table + recherche + tri + pagination + export CSV en un composant.

Avoid: Affichage simple sans outillage (bpm.table) ou gestion avec écriture (bpm.crud).

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md) · [bpm.plotlyChart](https://blueprint-modular.com/composants/plotlychart.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.barChart](https://blueprint-modular.com/composants/barchart.md)

[Live demo](https://blueprint-modular.com/composants/dataexplorer) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
