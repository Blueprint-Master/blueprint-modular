# bpm.dateInput

Date picker. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Sélecteur de date.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.dateInput({ label: "Date de livraison", value: new Date(), onChange: setDate })
```

## Props

A star marks a required prop.

```ts
label?: string
  value?: Date | string | null
  onChange?: (value: Date | null) => void
  disabled?: boolean
  help?: string | null
  min?: Date | string | null
  max?: Date | string | null
  error?: string | null  — Message d'erreur du CHAMP : contour rouge + message sous le champ (role=alert, aria-invalid). Additif : défaut null = rendu inchangé.
```

## When to use it

Saisir une date ponctuelle (Field date/datetime) : échéance, date d'événement.

Avoid: Période ou intervalle (bpm.dateRangePicker), heure seule (bpm.timeInput).

## Related

[bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.timeInput](https://blueprint-modular.com/composants/timeinput.md) · [bpm.dateRangePicker](https://blueprint-modular.com/composants/daterangepicker.md)

## Field use

Referenced in 507 generated applications, 459 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/dateinput) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
