# bpm.expander

Expandable block. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Bloc repliable.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.expander({ title: "Détails techniques", defaultExpanded: false, children: "..." })
```

## Props

A star marks a required prop.

```ts
title*: React.ReactNode
  children*: React.ReactNode
  defaultExpanded?: boolean
  className?: string
```

## When to use it

Détail secondaire masquable : l'utilisateur choisit d'approfondir.

Avoid: Contenu essentiel à la décision (le laisser visible) ou séries de sections (bpm.accordion).

## Related

[bpm.text](https://blueprint-modular.com/composants/text.md) · [bpm.jsonViewer](https://blueprint-modular.com/composants/jsonviewer.md) · [bpm.table](https://blueprint-modular.com/composants/table.md)

[Live demo](https://blueprint-modular.com/composants/expander) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
