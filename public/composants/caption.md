# bpm.caption

Caption or secondary text. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Légende ou texte secondaire.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.caption({ children: "Données CA 2024 — source DGFiP." })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
  className?: string
  style?: React.CSSProperties
```

## When to use it

Texte secondaire : légende sous un indicateur, un média ou un champ ; précision de source ou d'unité.

Avoid: Contenu principal (bpm.text) ou information critique qui doit rester lisible.

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.image](https://blueprint-modular.com/composants/image.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md)

[Live demo](https://blueprint-modular.com/composants/caption) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
