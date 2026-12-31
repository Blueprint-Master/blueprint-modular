# bpm.grid

Responsive grid layout. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Grille responsive.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.grid({ cols: 3, gap: 16, children: <>{bpm.metric({ label: "Commandes", value: 128 })}{bpm.metric({ label: "Livrées", value: 117 })}{bpm.metric({ label: "En retard", value: 4 })}</> })
```

## Props

A star marks a required prop.

```ts
cols?: number | { xs?: number; sm?: number; md?: number; lg?: number }
  gap?: number | string
  className?: string
  children?: React.ReactNode
```

## When to use it

Disposer des éléments homogènes en grille responsive (cartes, métriques, vignettes).

Avoid: Colonnes de contenus hétérogènes (bpm.column) ou données tabulaires (bpm.table).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.image](https://blueprint-modular.com/composants/image.md)

[Live demo](https://blueprint-modular.com/composants/grid) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
