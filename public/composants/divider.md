# bpm.divider

Horizontal divider. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Séparateur horizontal.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.divider({ label: "ou", orientation: "horizontal" })
```

## Props

A star marks a required prop.

```ts
label?: string
  orientation?: "horizontal" | "vertical"
  thickness?: number  — Épaisseur en pixels (défaut 1).
  color?: string  — Couleur de la ligne (CSS, ex. var(--bpm-border), #ccc, rgb(0,0,0)).
  className?: string
```

## When to use it

Marquer une rupture thématique entre deux blocs de même niveau.

Avoid: Compenser un manque de hiérarchie (préférer bpm.title2/title3) ou espacer (marges).

## Related

[bpm.title2](https://blueprint-modular.com/composants/title2.md) · [bpm.container](https://blueprint-modular.com/composants/container.md)

## Field use

Referenced in 82 generated applications, 81 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/divider) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
