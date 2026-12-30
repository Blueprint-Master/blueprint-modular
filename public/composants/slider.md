# bpm.slider

Slider with min, max and step. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Curseur min/max/step.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.slider({ label: "Volume", value: 70, min: 0, max: 100, onChange: setVolume })
```

## Props

A star marks a required prop.

```ts
value?: number
  min?: number
  max?: number
  step?: number
  onChange?: (value: number) => void
  label?: string
  disabled?: boolean
  className?: string
```

## When to use it

Valeur approximative dans une plage bornée où la position relative compte plus que le chiffre exact.

Avoid: Valeur précise à saisir (bpm.numberInput) ou plage non bornée.

## Related

[bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.numberInput](https://blueprint-modular.com/composants/numberinput.md)

## Field use

Referenced in 12 generated applications, 10 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/slider) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
