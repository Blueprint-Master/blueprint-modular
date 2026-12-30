# bpm.card

Card with a title and content. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Carte avec titre et contenu.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.card({ title: "Contrat Premium", subtitle: "Renouvellement mars 2025", children: "..." })
```

## Props

A star marks a required prop.

```ts
title?: React.ReactNode
  subtitle?: React.ReactNode
  image?: string
  imageAlt?: string
  children?: React.ReactNode
  actions?: React.ReactNode
  variant?: CardVariant
  inverted?: boolean  — Couleur inversée : fond sombre, texte blanc (style zone type Executive Summary).
  className?: string
```

## Types

```ts
type CardVariant = "default" | "elevated" | "outlined";
```

## When to use it

Unité de contenu autonome : regrouper ce qui se lit ensemble (un indicateur et sa légende, une entité et ses actions).

Avoid: Simple espacement (bpm.container) ou mise en avant éditoriale structurée (bpm.highlightBox).

## Related

[bpm.grid](https://blueprint-modular.com/composants/grid.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.button](https://blueprint-modular.com/composants/button.md)

## Field use

Referenced in 434 generated applications, 405 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/card) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
