# bpm.inlineEdit

Click-to-edit field for text, number or select. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Champ éditable au clic : texte, nombre ou select.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.inlineEdit({ value: "Mon texte", onSave: (v) => console.log(v), type: "text" })
```

## Props

A star marks a required prop.

```ts
value*: string | number
  onSave*: (next: string | number) => void | Promise<void>
  type?: InlineEditType
  options?: { value: string; label: string }[]
  placeholder?: string
  disabled?: boolean
  className?: string
```

## Types

```ts
type InlineEditType = "text" | "number" | "select";
```

## When to use it

Corriger directement une valeur de texte, de nombre ou de liste dans son contexte de lecture.

Avoid: Pour des champs interdépendants, préférer un formulaire avec validation globale.

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.groupedList](https://blueprint-modular.com/composants/groupedlist.md) · [bpm.toast](https://blueprint-modular.com/composants/toast.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md)

[Live demo](https://blueprint-modular.com/composants/inlineedit) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
