# bpm.reportPage

Structured report page with text, tables, charts and KPIs. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Page de rapport structurée avec sections (titre, texte, tableau, graphique, KPI), impression PDF via window.print.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.reportPage({ title: "Rapport mensuel", sections: [{ type: "heading", text: "Résumé" }, { type: "kpi", label: "CA", value: "150k€" }] })
```

## Props

A star marks a required prop.

```ts
title*: string
  subtitle?: string
  date?: string
  logo?: React.ReactNode
  sections*: ReportSection[]
  exportable?: boolean
  className?: string
```

## Types

```ts
type ReportSection =
  | { type: "heading"; text: string; level?: 1 | 2 | 3 }
  | { type: "text"; content: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "chart"; title?: string; data: { timestamp: number; value: number }[] }
  | { type: "kpi"; label: string; value: string; hint?: string }
  | { type: "divider" };
```

## When to use it

Assembler un rapport daté en sections de texte, tableaux, indicateurs et graphiques imprimables.

Avoid: Pour une analyse interactive de lignes brutes, préférer bpm.dataExplorer.

## Related

[bpm.printLayout](https://blueprint-modular.com/composants/printlayout.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.invoiceTemplate](https://blueprint-modular.com/composants/invoicetemplate.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md)

[Live demo](https://blueprint-modular.com/composants/reportpage) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
