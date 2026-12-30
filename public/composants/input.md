# bpm.input

Single-line text input. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Champ texte une ligne.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.input({ label: "Email", value: email, onChange: setEmail, type: "email", placeholder: "exemple@mail.com" })
```

## Props

A star marks a required prop.

```ts
label?: string  — Label affiché au-dessus du champ.
  value?: string  — Valeur contrôlée.
  onChange?: (value: string) => void  — Callback — reçoit la valeur string, pas un Event. Ex: (v) => setValue(v)
  placeholder?: string
  type?: "text" | "email" | "password" | "number" | "search" | "date"  — Type HTML. Default: 'text'.
  disabled?: boolean  — Désactive le champ.
  error?: string | null  — Message d'erreur du CHAMP : contour rouge + message sous le champ (role=alert, aria-invalid). Additif : défaut null = rendu inchangé.
  className?: string
```

## When to use it

Saisir un champ texte court d'une entité (nom, référence, email).

Avoid: Texte long multiligne (bpm.textarea), nombre (bpm.numberInput), recherche d'entité liée (bpm.autocomplete).

## Related

[bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.autocomplete](https://blueprint-modular.com/composants/autocomplete.md) · [bpm.selectbox](https://blueprint-modular.com/composants/selectbox.md)

## Field use

Referenced in 517 generated applications, 467 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/input) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
