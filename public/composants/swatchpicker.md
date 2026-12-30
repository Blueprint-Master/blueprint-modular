# bpm.swatchPicker

Named color swatch picker. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Sélectionner une teinte nommée dans un nuancier fermé, au clavier ou au toucher.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.swatchPicker({label:"Encre",options:[{label:"Nuit",hex:"#153758"}],value:"#153758",onChange:()=>{}})
```

## Props

A star marks a required prop.

```ts
label*: string
  options*: { label: string; hex: string }[]
  value*: string
  onChange*: (hex: string) => void
  disabled?: boolean
```

## When to use it

Sélectionner une teinte nommée dans un nuancier fermé, au clavier ou au toucher.

Avoid: Pour créer une couleur libre, choisir bpm.colorPicker.

## Related

[bpm.colorPicker](https://blueprint-modular.com/composants/colorpicker.md)

[Live demo](https://blueprint-modular.com/composants/swatchpicker) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
