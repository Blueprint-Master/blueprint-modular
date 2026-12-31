# bpm.button

Action button (primary, secondary, outline). Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Bouton d'action (primary, secondary, outline).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.button({ children: "Enregistrer", variant: "primary", icon: "check", onClick: () => save() })
```

## Props

A star marks a required prop.

```ts
children?: React.ReactNode
  onClick?: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  raised?: boolean  — Toolbar : ghost avec hover surface + shadow
  icon?: string | null
  iconRight?: string | null
  loading?: boolean
  disabled?: boolean
  fullWidth?: boolean
  type?: "button" | "submit" | "reset"
  className?: string
  style?: React.CSSProperties
```

## Types

```ts
type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive"
  | "link";
type ButtonSize = "small" | "medium" | "large" | "sm" | "md" | "lg";
```

## When to use it

Déclencher un événement de domaine ou une transition : créer, valider, lancer. La variante reflète la priorité de l'action.

Avoid: Navigation entre pages (lien/bpm.topNav) ou bascule d'état persistante (bpm.checkbox, toggle).

## Related

[bpm.confirmModal](https://blueprint-modular.com/composants/confirmmodal.md) · [bpm.modal](https://blueprint-modular.com/composants/modal.md) · [bpm.toast](https://blueprint-modular.com/composants/toast.md) · [bpm.fab](https://blueprint-modular.com/composants/fab.md)

## Field use

Referenced in 525 generated applications, 473 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/button) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
