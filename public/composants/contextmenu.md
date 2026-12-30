# bpm.contextMenu

Context menu opened by right click or click. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Menu contextuel positionné dynamiquement, déclenché par clic droit ou clic simple.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.contextMenu({ items: [{ id: "copy", label: "Copier", onSelect: copy }], trigger: bpm.button({ children: "Actions" }), triggerOn: "click" })
```

## Props

A star marks a required prop.

```ts
items*: ContextMenuItem[]
  trigger*: React.ReactNode
  triggerOn?: "contextmenu" | "click"
  className?: string
```

## Types

```ts
interface ContextMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect?: () => void;
}
```

## When to use it

Proposer des actions secondaires liées à la ligne ou à l’objet ciblé.

Avoid: Une action essentielle doit avoir une commande visible, par exemple bpm.button.

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.groupedList](https://blueprint-modular.com/composants/groupedlist.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.popover](https://blueprint-modular.com/composants/popover.md)

[Live demo](https://blueprint-modular.com/composants/contextmenu) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
