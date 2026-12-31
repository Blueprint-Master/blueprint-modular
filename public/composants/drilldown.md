# bpm.drillDown

Drill-down navigation through hierarchical data. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Navigation multi-niveaux avec fil d'Ariane pour explorer des données hiérarchiques par clic sur les lignes.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.drillDown({ levels: [{ key: "region", label: "Régions", columns: [{ key: "name", label: "Région" }, { key: "sales", label: "Ventes" }], items: [{ name: "Nord", sales: 120 }, { name: "Sud", sales: 95 }] }], currentLevel: 0, onDrill: (item, next) => setLevel(next), onBack: () => setLevel(0) })
```

## Props

A star marks a required prop.

```ts
levels*: DrillDownLevel<T>[]
  currentLevel*: number
  onDrill*: (item: T, nextLevel: number) => void
  onBack*: () => void
  breadcrumbs?: boolean
```

## Types

```ts
type DrillDownLevel<T extends Record<string, unknown>> = {
  key: string;
  label: string;
  columns: { key: keyof T; label: string }[];
  items: T[];
};
```

## When to use it

Descendre de la synthèse au détail par niveaux successifs et remonter au niveau parent.

Avoid: Pour ouvrir une fiche tout en gardant la liste visible, employer bpm.masterDetail.

## Related

[bpm.breadcrumbs](https://blueprint-modular.com/composants/breadcrumbs.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md)

[Live demo](https://blueprint-modular.com/composants/drilldown) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
