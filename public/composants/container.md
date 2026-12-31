# bpm.container

Container with an optional title. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Conteneur avec titre optionnel.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.container({ children: "..." })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
  className?: string
  style?: React.CSSProperties
```

## When to use it

Regrouper un bloc de contenu, avec titre optionnel, sans la matérialité d'une carte.

Avoid: Unité autonome détachée du fond (bpm.card) ou zone défilante (bpm.scrollContainer).

## Related

[bpm.title3](https://blueprint-modular.com/composants/title3.md) · [bpm.text](https://blueprint-modular.com/composants/text.md) · [bpm.table](https://blueprint-modular.com/composants/table.md)

## Field use

Referenced in 520 generated applications, 468 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/container) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
