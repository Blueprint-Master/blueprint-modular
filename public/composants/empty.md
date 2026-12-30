# bpm.empty

Minimal empty state with icon and message. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*État vide minimal (icône + message).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.empty({ children: "Texte optionnel" })
```

## Props

A star marks a required prop.

```ts
children?: React.ReactNode
  className?: string
  style?: React.CSSProperties
```

## When to use it

Absence de données minimale (icône + message) dans un espace restreint : cellule, panneau, widget.

Avoid: État vide pleine page avec action de création (bpm.emptyState).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.drawer](https://blueprint-modular.com/composants/drawer.md) · [bpm.column](https://blueprint-modular.com/composants/column.md) · [bpm.grid](https://blueprint-modular.com/composants/grid.md)

[Live demo](https://blueprint-modular.com/composants/empty) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
