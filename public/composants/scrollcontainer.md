# bpm.scrollContainer

Scrollable container with a maximum height. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Conteneur avec défilement interne (hauteur max, scrollbar optionnelle).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.scrollContainer({ children: <Content />, height: 400, direction: "vertical", hideScrollbar: true })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
  height?: string | number  — Hauteur du conteneur (défaut '100%').
  maxHeight?: string | number  — Hauteur max pour limiter le scroll.
  direction?: "vertical" | "horizontal" | "both"  — Direction du scroll (défaut 'vertical').
  hideScrollbar?: boolean  — Masquer la scrollbar visuelle (défaut false).
  className?: string
```

## When to use it

Contenir un contenu long dans une hauteur bornée avec défilement interne (logs, listes denses).

Avoid: Pagination de collections (bpm.pagination) ou laisser défiler la page entière.

## Related

[bpm.activityFeed](https://blueprint-modular.com/composants/activityfeed.md) · [bpm.codeBlock](https://blueprint-modular.com/composants/codeblock.md) · [bpm.table](https://blueprint-modular.com/composants/table.md)

[Live demo](https://blueprint-modular.com/composants/scrollcontainer) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
