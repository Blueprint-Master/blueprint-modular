# bpm.colorPicker

Color picker. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Sélecteur de couleur.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.colorPicker({ label: "Couleur principale", value: "#00a3e2", onChange: setColor })
```

## Props

A star marks a required prop.

```ts
label?: string
  value?: string
  onChange?: (value: string) => void
  help?: string | null
  disabled?: boolean
```

## When to use it

Choisir une couleur : branding, catégorisation visuelle d'une entité (étiquette, calendrier).

Avoid: Choix dans une palette fermée imposée (bpm.selectbox d'EnumValues colorées).

## Related

[bpm.chip](https://blueprint-modular.com/composants/chip.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.input](https://blueprint-modular.com/composants/input.md)

[Live demo](https://blueprint-modular.com/composants/colorpicker) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
