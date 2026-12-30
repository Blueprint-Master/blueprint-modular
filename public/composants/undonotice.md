# bpm.undoNotice

Undo notice for a reversible change. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Confirmer une modification réversible et proposer son annulation explicite.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.undoNotice({message:"Note archivée",onUndo:()=>{},onDismiss:()=>{}})
```

## Props

A star marks a required prop.

```ts
message*: string
  onUndo*: () => void
  onDismiss*: () => void
  pending?: boolean
```

## When to use it

Confirmer une modification réversible et proposer son annulation explicite.

Avoid: Pour une suppression définitive, demander une confirmation avec bpm.confirmModal.

## Related

[bpm.toast](https://blueprint-modular.com/composants/toast.md)

[Live demo](https://blueprint-modular.com/composants/undonotice) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
