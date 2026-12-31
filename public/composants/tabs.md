# bpm.tabs

Tabs. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Onglets pour organiser le contenu.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.tabs({ tabs: [{ label: "Aperçu", content: <Overview /> }, { label: "Détails", content: <Details /> }], defaultTab: 0 })
```

## Props

A star marks a required prop.

```ts
tabs?: TabsItems  — Onglets : tableau de { label, content } ou chaînes (label uniquement).
  defaultTab?: number  — Index de l'onglet actif au montage. Default: 0.
  onChange?: (index: number) => void
  className?: string
```

## Types

```ts
type TabsItems = (string | TabItem)[];
interface TabItem {
  label: string;
  content: React.ReactNode | null;
  key?: string | number;
}
```

## When to use it

Vues alternatives de même rang sur un même sujet : une seule visible à la fois.

Avoid: Étapes ordonnées d'un processus (bpm.stepper, bpm.wizardForm) ou sections à lecture continue (bpm.accordion).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.pageLayout](https://blueprint-modular.com/composants/pagelayout.md) · [bpm.plotlyChart](https://blueprint-modular.com/composants/plotlychart.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md)

## Field use

Referenced in 218 generated applications, 211 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/tabs) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
