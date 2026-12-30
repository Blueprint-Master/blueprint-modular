# bpm.exportButton

Export data as CSV or JSON. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Bouton d'export avec menu déroulant pour télécharger en CSV ou JSON avec configuration BOM/délimiteur.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.exportButton({ data: rows, filename: "export", formats: ["csv", "json"], csvDelimiter: ";" })
```

## Props

A star marks a required prop.

```ts
data*: T[] | (() => T[])
  filename*: string
  formats?: ("csv" | "json")[]
  columns?: ExportColumn<T>[]
  csvDelimiter?: ";" | ","
  csvBOM?: boolean
  inline?: boolean  — Show the format choices in the document flow, without a popup.
  protectCsvText?: boolean  — Prefix formula-like text with an apostrophe in CSV only.
  className?: string
```

## Types

```ts
interface ExportColumn<T> {
  key: keyof T & string;
  header: string;
}
```

## When to use it

Télécharger un jeu de données délimité en CSV ou en JSON.

Avoid: Pour une sortie paginée destinée à l’impression, préférer bpm.reportPage.

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md) · [bpm.dataExplorer](https://blueprint-modular.com/composants/dataexplorer.md)

[Live demo](https://blueprint-modular.com/composants/exportbutton) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
