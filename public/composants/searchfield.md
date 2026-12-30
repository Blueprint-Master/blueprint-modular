# bpm.searchField

Search field that filters a list. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Filtrer une liste avec une requête effaçable, sans perdre le focus.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.searchField({label:"Rechercher", value:"", onChange: () => {}})
```

## Props

A star marks a required prop.

```ts
label*: string
  value*: string
  onChange*: (value: string) => void
  disabled?: boolean
  results?: number
```

## When to use it

Filtrer une liste avec une requête effaçable, sans perdre le focus.

Avoid: Pour compléter une entité distante, utiliser bpm.autocomplete.

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md)

[Live demo](https://blueprint-modular.com/composants/searchfield) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
