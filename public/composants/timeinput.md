# bpm.timeInput

Time input. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Saisie de l'heure.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.timeInput({ label: "Heure de début", value: time, onChange: setTime })
```

## Props

A star marks a required prop.

```ts
label?: string
  value?: Date | string | null
  onChange?: (value: Date | null) => void
  disabled?: boolean
  min?: string
  max?: string
```

## When to use it

Saisir une heure seule (créneau, horaire récurrent).

Avoid: Date complète (bpm.dateInput) ou durée libre (bpm.numberInput + unité).

## Related

[bpm.dateInput](https://blueprint-modular.com/composants/dateinput.md) · [bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.scheduler](https://blueprint-modular.com/composants/scheduler.md)

[Live demo](https://blueprint-modular.com/composants/timeinput) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
