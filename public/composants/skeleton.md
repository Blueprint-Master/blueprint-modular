# bpm.skeleton

Loading skeleton. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Placeholder de chargement (skeleton).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.skeleton({ width: 200, height: 20, variant: "text" })
```

## Props

A star marks a required prop.

```ts
variant?: SkeletonVariant
  width?: number | string
  height?: number | string
  className?: string
  animated?: boolean  — Désactive l'animation pulse (utile pour screenshots, tests, prefers-reduced-motion).
  shimmer?: boolean  — Animation shimmer (dégradé balayant) en alternative au pulse.
  rounded?: SkeletonRounded  — Contrôle le rayon des bords (ignoré si variant === "circular").
  lines?: number  — Nombre de lignes de skeleton empilées (variant text). Default: 1.
```

## Types

```ts
type SkeletonVariant = "rectangular" | "circular" | "text";
type SkeletonRounded = "sm" | "md" | "lg" | "full";
```

## When to use it

Attente de contenu dont la forme est connue : préfigure la mise en page pendant le chargement.

Avoid: Attente sans forme prévisible (bpm.spinner) ou absence réelle de données (bpm.emptyState).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.grid](https://blueprint-modular.com/composants/grid.md)

## Field use

Referenced in 25 generated applications, 24 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/skeleton) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
