# bpm.selectbox

Select dropdown. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Liste déroulante.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.selectbox({ label: "Pays", options: ["France", "Belgique", "Suisse"], value: selected, onChange: setSelected })
```

## Props

A star marks a required prop.

```ts
label?: string  — Label affiché au-dessus.
  options?: SelectboxOption[]  — Liste d'options. Format : string[] ou [{value, label}].
  value?: string | null  — Valeur sélectionnée (contrôlé).
  onChange?: (value: string) => void  — Callback — reçoit la valeur string sélectionnée.
  disabled?: boolean
  help?: string | null
  placeholder?: string
  required?: boolean
  error?: string | null  — Message d'erreur du CHAMP : contour rouge + message sous le champ (role=alert, aria-invalid). Additif : défaut null = rendu inchangé.
  triggerHeight?: number  — Hauteur du trigger (px) pour alignement avec d'autres champs (ex. FilterPanel).
```

## Types

```ts
type SelectboxOption = string | { value: string; label: string };
```

## When to use it

Choisir UNE valeur parmi une énumération fermée (Field enum) de taille moyenne (5-15 options).

Avoid: ≤5 options visibles d'un coup (bpm.radioGroup) ou recherche dans une longue liste/relation (bpm.autocomplete).

## Related

[bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md) · [bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.input](https://blueprint-modular.com/composants/input.md) · [bpm.radioGroup](https://blueprint-modular.com/composants/radiogroup.md) · [bpm.autocomplete](https://blueprint-modular.com/composants/autocomplete.md)

## Field use

Referenced in 514 generated applications, 464 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/selectbox) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
