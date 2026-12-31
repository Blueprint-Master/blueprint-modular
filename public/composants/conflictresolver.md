# bpm.conflictResolver

Resolve two conflicting versions with an explicit choice. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Présenter deux versions concurrentes et confirmer un choix explicite sans option présélectionnée.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.conflictResolver({revision:"a1",local:"12",remote:"14",onResolve:()=>{}})
```

## Props

A star marks a required prop.

```ts
revision*: string
  local*: string
  remote*: string
  onResolve*: (choice: "local" | "remote" | "both", revision: string) => void
  pending?: boolean
```

## When to use it

Présenter deux versions concurrentes et confirmer un choix explicite sans option présélectionnée.

Avoid: Pour une simple comparaison en lecture seule, utiliser bpm.diffViewer.

## Related

[bpm.diffViewer](https://blueprint-modular.com/composants/diffviewer.md)

[Live demo](https://blueprint-modular.com/composants/conflictresolver) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
