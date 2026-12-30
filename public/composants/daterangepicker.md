# bpm.dateRangePicker

Date range picker. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Sélecteur de plage de dates.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.dateRangePicker({ label: "Période", start: startDate, end: endDate, onChange: (s, e) => setRange(s, e) })
```

## Props

A star marks a required prop.

```ts
label?: string
  start?: Date | string | null
  end?: Date | string | null
  onChange?: (start: Date | null, end: Date | null) => void
  disabled?: boolean
  min?: Date | string | null
  max?: Date | string | null
```

## When to use it

Saisir une période (début/fin) : filtre temporel d'une série, plage de validité.

Avoid: Date unique (bpm.dateInput).

## Related

[bpm.lineChart](https://blueprint-modular.com/composants/linechart.md) · [bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md) · [bpm.dataExplorer](https://blueprint-modular.com/composants/dataexplorer.md) · [bpm.dateInput](https://blueprint-modular.com/composants/dateinput.md)

[Live demo](https://blueprint-modular.com/composants/daterangepicker) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
