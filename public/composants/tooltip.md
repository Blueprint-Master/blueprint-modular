# bpm.tooltip

Tooltip shown on hover. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Info-bulle au survol.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.tooltip({ text: "Exporter en PDF", children: <button>Export</button> })
```

## Props

A star marks a required prop.

```ts
text*: string
  children*: React.ReactNode
  position?: TooltipPlacement
  backgroundColor?: string | null  — Couleur de fond du tooltip (hex, rgb ou nom CSS). Par défaut : noir.
  textColor?: string | null  — Couleur du texte du tooltip (hex, rgb ou nom CSS). Par défaut : blanc.
```

## Types

```ts
type TooltipPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "right";
```

## When to use it

Aide contextuelle d'un mot ou d'une icône au survol : définition, unité, raccourci.

Avoid: Contenu indispensable (le rendre visible) ou contenu riche (bpm.popover).

## Related

[bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md)

## Field use

Referenced in 3 generated applications, 3 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/tooltip) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
