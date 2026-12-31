# bpm.radioGroup

Radio button group. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Groupe de boutons radio.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.radioGroup({ name: "choix", label: "Choisissez", options: ["A", "B", "C"], value: selected, onChange: setSelected })
```

## Props

A star marks a required prop.

```ts
name?: string
  label?: string
  options?: RadioOption[]
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean
  layout?: "vertical" | "horizontal"
  className?: string
```

## Types

```ts
type RadioOption = string | { value: string; label?: string };
```

## When to use it

Choix exclusif parmi ≤5 options toutes visibles : l'utilisateur compare avant de choisir.

Avoid: Plus de 5 options (bpm.selectbox) ou choix multiples (bpm.checkbox).

## Related

[bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.checkbox](https://blueprint-modular.com/composants/checkbox.md) · [bpm.selectbox](https://blueprint-modular.com/composants/selectbox.md) · [bpm.input](https://blueprint-modular.com/composants/input.md)

## Field use

Referenced in 15 generated applications, 14 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/radiogroup) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
