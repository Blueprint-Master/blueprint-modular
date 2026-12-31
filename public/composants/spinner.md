# bpm.spinner

Loading spinner. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Indicateur de chargement.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.spinner({ text: "Chargement des commandes...", size: "medium" })
```

## Props

A star marks a required prop.

```ts
text?: string
  size?: SpinnerSize
  variant?: SpinnerVariant
  neutral?: boolean  — Utilise la couleur texte (gris) au lieu de l'accent pour homogénéiser avec flèches/icônes neutres
  className?: string
```

## Types

```ts
type SpinnerSize = "small" | "medium" | "large";
type SpinnerVariant =
  | "circle"
  | "dot"
  | "wheel"
  | "pulse"
  | "bars"
  | "dualRing"
  | "dotsRing"
  | "isoBlocks"
  | "modularRings"
  | "hexSegments"
  | "modularGrid";
```

## When to use it

Attente courte et indéterminée d'une opération locale.

Avoid: Contenu à forme prévisible (bpm.skeleton) ou progression mesurable (bpm.progress).

## Related

[bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.card](https://blueprint-modular.com/composants/card.md)

## Field use

Referenced in 2 generated applications, 2 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/spinner) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
