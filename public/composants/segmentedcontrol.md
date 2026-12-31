# bpm.segmentedControl

Segmented control for one exclusive choice. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Choisir une valeur exclusive parmi quelques options visibles.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.segmentedControl({label:"Durée", options:["Jour","Mois"], value:"Jour",onChange:()=>{}})
```

## Props

A star marks a required prop.

```ts
label*: string
  options*: string[]
  value*: string
  onChange*: (value: string) => void
  disabled?: boolean
```

## When to use it

Choisir une valeur exclusive parmi quelques options visibles.

Avoid: Pour changer de panneau, utiliser bpm.tabs.

## Related

[bpm.radioGroup](https://blueprint-modular.com/composants/radiogroup.md)

[Live demo](https://blueprint-modular.com/composants/segmentedcontrol) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
