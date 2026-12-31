# bpm.column

Page columns layout. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Diviser la page en 1, 2, 3 ou plus colonnes.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.column({ columns: 3, gap: "1rem", children: <>{bpm.metric({ label: "Commandes", value: 128 })}{bpm.metric({ label: "Livrées", value: 117 })}{bpm.metric({ label: "En retard", value: 4 })}</> })
```

## Props

A star marks a required prop.

```ts
columns?: number  — Nombre de colonnes (1, 2, 3, 4, etc.).
  gap?: number | string  — Espacement entre les colonnes (CSS, ex. "1rem", 16).
  className?: string
  children?: React.ReactNode
```

## When to use it

Diviser l'écran en colonnes de contenus hétérogènes (formulaire + aide, liste + résumé).

Avoid: Grille d'éléments homogènes (bpm.grid) ou vue liste/détail liée (bpm.masterDetail).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.container](https://blueprint-modular.com/composants/container.md) · [bpm.grid](https://blueprint-modular.com/composants/grid.md)

[Live demo](https://blueprint-modular.com/composants/column) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
