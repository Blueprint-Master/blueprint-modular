# bpm.splitView

Resizable split view. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Deux volets redimensionnables avec séparateur draggable.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.splitView({ left: <List />, right: <Detail />, defaultSplit: 30, direction: "horizontal" })
```

## Props

A star marks a required prop.

```ts
left*: React.ReactNode
  right*: React.ReactNode
  defaultSplit?: number
  minLeft?: number
  minRight?: number
  direction?: "horizontal" | "vertical"
  className?: string
```

## When to use it

Comparer deux vues redimensionnables ou garder un éditeur et son résultat côte à côte.

Avoid: Pour alterner des vues sur un écran trop étroit, utiliser bpm.tabs.

## Related

[bpm.codeEditor](https://blueprint-modular.com/composants/codeeditor.md) · [bpm.filePreview](https://blueprint-modular.com/composants/filepreview.md) · [bpm.masterDetail](https://blueprint-modular.com/composants/masterdetail.md) · [bpm.panel](https://blueprint-modular.com/composants/panel.md)

[Live demo](https://blueprint-modular.com/composants/splitview) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
