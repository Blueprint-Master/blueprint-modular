# bpm.drawer

Side drawer for details, forms or filters. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Tiroir / panneau latéral (détail, formulaire, filtres).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.drawer({ open: true, onClose: close, title: "Détails", side: "right", children: <Content /> })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
  open*: boolean
  onClose*: () => void
  title?: React.ReactNode
  side?: "left" | "right"
  width?: number | string
  className?: string
```

## When to use it

Panneau latéral de travail : détail, formulaire ou filtres consultés en parallèle du contenu principal.

Avoid: Décision bloquante (bpm.modal, bpm.confirmModal) ou contenu ancré ponctuel (bpm.popover).

## Related

[bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.modal](https://blueprint-modular.com/composants/modal.md) · [bpm.panel](https://blueprint-modular.com/composants/panel.md)

## Field use

Referenced in 3 generated applications, 3 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/drawer) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
