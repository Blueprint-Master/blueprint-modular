# bpm.fab

Floating action button. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Bouton d'action flottant (FAB).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.fab({ icon: <PlusIcon />, label: "Nouveau", onClick: create, position: "bottom-right" })
```

## Props

A star marks a required prop.

```ts
icon?: React.ReactNode
  label?: string
  onClick?: () => void
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left"
  className?: string
```

## When to use it

Action primaire unique et récurrente d'un écran, accessible en permanence (créer, ajouter).

Avoid: Actions secondaires ou multiples (bpm.button) ; écrans sans action dominante.

## Related

[bpm.modal](https://blueprint-modular.com/composants/modal.md) · [bpm.crud](https://blueprint-modular.com/composants/crud.md) · [bpm.toast](https://blueprint-modular.com/composants/toast.md) · [bpm.button](https://blueprint-modular.com/composants/button.md)

[Live demo](https://blueprint-modular.com/composants/fab) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
