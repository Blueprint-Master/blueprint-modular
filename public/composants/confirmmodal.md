# bpm.confirmModal

Confirmation dialog for destructive actions. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Modal de confirmation pour actions destructives (danger, warning, info).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.confirmModal({ isOpen: true, title: "Supprimer ?", message: "Cette action est irréversible.", onConfirm: remove, onCancel: close, variant: "danger" })
```

## Props

A star marks a required prop.

```ts
isOpen*: boolean
  onConfirm*: () => void
  onCancel*: () => void
  title*: string
  message*: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: ConfirmModalVariant
  isLoading?: boolean
```

## Types

```ts
type ConfirmModalVariant = "danger" | "warning" | "info";
```

## When to use it

Garde avant action irréversible ou coûteuse : exiger une confirmation explicite (danger, warning, info).

Avoid: Actions réversibles banales (friction inutile) ou saisie complémentaire (bpm.modal).

## Related

[bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.toast](https://blueprint-modular.com/composants/toast.md) · [bpm.crud](https://blueprint-modular.com/composants/crud.md) · [bpm.modal](https://blueprint-modular.com/composants/modal.md)

[Live demo](https://blueprint-modular.com/composants/confirmmodal) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
