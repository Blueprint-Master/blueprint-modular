# bpm.copyField

Copy a value to the clipboard with confirmed success. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Copier une valeur et confirmer uniquement après succès de l’adaptateur de presse-papiers.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.copyField({label:"Référence",value:"RC-01",copy:async()=>{}})
```

## Props

A star marks a required prop.

```ts
label*: string
  value*: string
  copy*: (value: string) => Promise<void>
  disabled?: boolean
```

## When to use it

Copier une valeur et confirmer uniquement après succès de l’adaptateur de presse-papiers.

Avoid: Pour partager un document, choisir bpm.exportButton.

## Related

[bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md)

[Live demo](https://blueprint-modular.com/composants/copyfield) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
