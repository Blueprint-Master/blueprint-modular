# bpm.quantityStepper

Quantity stepper with bounds. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Ajuster une quantité entière bornée par pas avec deux commandes.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.quantityStepper({label:"Lots",value:2,min:1,max:10,onChange:()=>{}})
```

## Props

A star marks a required prop.

```ts
label*: string
  value*: number
  min*: number
  max*: number
  step?: number
  onChange*: (value: number) => void
  disabled?: boolean
```

## When to use it

Ajuster une quantité entière bornée par pas avec deux commandes.

Avoid: Pour un montant décimal libre, utiliser bpm.numberInput.

## Related

[bpm.numberInput](https://blueprint-modular.com/composants/numberinput.md)

[Live demo](https://blueprint-modular.com/composants/quantitystepper) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
