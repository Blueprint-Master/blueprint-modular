# bpm.autocomplete

Text input with suggestions. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Champ de saisie avec suggestions.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.autocomplete({ label: "Ville", options: [{ value: "paris", label: "Paris" }], onChange: (v) => console.log(v) })
```

## Props

A star marks a required prop.

```ts
label?: string
  placeholder?: string
  value?: string
  onChange?: (value: string) => void  — Texte SAISI — appelé à chaque frappe ET à la sélection. Ne distingue pas les deux : voir `onSelect`.
  onSelect?: (option: AutocompleteOption) => void
  options*: AutocompleteOption[]
  error?: string | null  — Message d'erreur du CHAMP : contour rouge + message sous le champ (role=alert, aria-invalid). Additif : défaut null.
  className?: string
```

## Types

```ts
interface AutocompleteOption {
  value: string;
  label: string;
}
```

## When to use it

Trouver une valeur par la frappe dans un grand référentiel : champ relation (Field relation) ou longue énumération.

Avoid: Petites listes fermées (bpm.selectbox, bpm.radioGroup) ou texte libre sans référentiel (bpm.input).

## Related

[bpm.chip](https://blueprint-modular.com/composants/chip.md) · [bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.input](https://blueprint-modular.com/composants/input.md)

## Field use

Referenced in 214 generated applications, 207 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/autocomplete) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
