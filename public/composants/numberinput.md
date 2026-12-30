# bpm.numberInput

Number input with min, max and step. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Champ numérique min/max/step.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.numberInput({ label: "Quantité", value: 10, onChange: setQty, min: 0, max: 100, step: 1 })
```

## Props

A star marks a required prop.

```ts
label?: string
  value?: number | null
  onChange?: (value: number | null) => void
  min?: number | null
  max?: number | null
  step?: number
  disabled?: boolean
  help?: string | null
  placeholder?: string
  error?: string | null  — Message d'erreur du CHAMP : contour rouge + message sous le champ (role=alert, aria-invalid). Additif : défaut null = rendu inchangé.
```

## When to use it

Saisir une valeur numérique précise (Field number), avec min/max/step traduisant les contraintes du champ.

Avoid: Valeur approximative dans une plage bornée (bpm.slider) ou texte libre (bpm.input).

## Related

[bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.input](https://blueprint-modular.com/composants/input.md) · [bpm.slider](https://blueprint-modular.com/composants/slider.md)

## Field use

Referenced in 500 generated applications, 453 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/numberinput) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
