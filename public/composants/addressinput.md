# bpm.addressInput

Postal address input, as one field or as separate address lines. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Champ de saisie d'adresse avec mode simple ou champs séparés (ligne 1, ligne 2, code postal, ville) et validation FR.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.addressInput({ mode: "fields", onChange: (addr) => console.log(addr) })
```

## Props

A star marks a required prop.

```ts
mode?: AddressInputMode
  value?: {
  line1?: string
  line2?: string
  city?: string
  postal?: string
  onChange?: (v: { line1: string; line2: string; city: string; postal: string }) => void
  className?: string
```

## Types

```ts
type AddressInputMode = "single" | "fields";
```

## When to use it

Saisir une adresse postale en texte libre ou en lignes, code postal et ville séparés.

Avoid: Un point géographique ou une emprise cadastrale demande bpm.locationField.

## Related

[bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.input](https://blueprint-modular.com/composants/input.md) · [bpm.autocomplete](https://blueprint-modular.com/composants/autocomplete.md)

[Live demo](https://blueprint-modular.com/composants/addressinput) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
