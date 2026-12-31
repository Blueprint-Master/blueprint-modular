# bpm.spinnerDot

Dot loading spinner. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Indicateur de chargement (points).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.spinnerDot({ size: "medium" })
```

## Props

A star marks a required prop.

```ts
className?: string
  size?: "small" | "medium" | "large"  — Taille : small (16px), medium (24px), large (32px).
```

## When to use it

Attente discrète en points : chargement inline (bouton, frappe IA, cellule).

Avoid: Attente de zone entière (bpm.spinner, bpm.skeleton).

## Related

[bpm.chatInterface](https://blueprint-modular.com/composants/chatinterface.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.spinner](https://blueprint-modular.com/composants/spinner.md) · [bpm.loadingBar](https://blueprint-modular.com/composants/loadingbar.md) · [bpm.skeleton](https://blueprint-modular.com/composants/skeleton.md)

[Live demo](https://blueprint-modular.com/composants/spinnerdot) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
