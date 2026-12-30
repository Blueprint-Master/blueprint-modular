# bpm.loadingBar

Animated loading bar. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Barre de chargement (sweep, blocks, iso, stacked, arc, dots).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.loadingBar({ variant: "sweep", value: 65, size: "default" })
```

## Props

A star marks a required prop.

```ts
variant?: LoadingBarVariant  — Variant visuel (sweep, blocks, iso, stacked, arc, dots).
  value?: number  — Pour les barres déterminées (ex. iso) : 0–100. Non fourni = indéterminé.
  size?: "thin" | "default" | "thick"  — Hauteur : thin (6px), default (8px), thick (12px).
  animated?: boolean  — Désactive l'animation (utile pour screenshots ou prefers-reduced-motion).
  className?: string
```

## Types

```ts
type LoadingBarVariant =
  | "sweep"
  | "blocks"
  | "iso"
  | "stacked"
  | "arc"
  | "dots";
```

## When to use it

Chargement global de page ou de zone, avec variantes visuelles (sweep, blocks, iso…).

Avoid: Progression mesurable vers une borne (bpm.progress) ou attente locale (bpm.spinner).

## Related

[bpm.pageLayout](https://blueprint-modular.com/composants/pagelayout.md) · [bpm.skeleton](https://blueprint-modular.com/composants/skeleton.md)

## Field use

Referenced in 484 generated applications, 435 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/loadingbar) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
