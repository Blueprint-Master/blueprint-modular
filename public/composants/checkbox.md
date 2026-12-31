# bpm.checkbox

Checkbox. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Case à cocher.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.checkbox({ label: "J'accepte les conditions", checked: false, onChange: setAccepted })
```

## Props

A star marks a required prop.

```ts
label?: React.ReactNode
  checked?: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
```

## When to use it

Saisir un booléen (Field boolean) : consentement, option, inclusion dans une sélection multiple.

Avoid: Choix exclusif entre valeurs (bpm.radioGroup) ou action immédiate (bpm.button).

## Related

[bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md)

## Field use

Referenced in 7 generated applications, 7 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/checkbox) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
