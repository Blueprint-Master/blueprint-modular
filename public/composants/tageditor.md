# bpm.tagEditor

Tag editor that prevents duplicates. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Ajouter et retirer des étiquettes libres en évitant les doublons.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.tagEditor({label:"Tags",value:["Paris"],onChange:()=>{}})
```

## Props

A star marks a required prop.

```ts
label*: string
  value*: string[]
  onChange*: (tags: string[]) => void
  disabled?: boolean
```

## When to use it

Ajouter et retirer des étiquettes libres en évitant les doublons.

Avoid: Pour une liste fermée, utiliser bpm.selectbox.

## Related

[bpm.chip](https://blueprint-modular.com/composants/chip.md)

[Live demo](https://blueprint-modular.com/composants/tageditor) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
