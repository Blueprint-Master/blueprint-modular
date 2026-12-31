# bpm.checklist

Checklist of independent tasks with a completion count. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Cocher plusieurs tâches indépendantes et suivre le nombre de tâches terminées.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.checklist({label:"Départ",items:[{id:"a",label:"Passeport"}],checked:[],onChange:()=>{}})
```

## Props

A star marks a required prop.

```ts
label*: string
  items*: { id: string; label: string; disabled?: boolean }[]
  checked*: string[]
  onChange*: (ids: string[]) => void
```

## When to use it

Cocher plusieurs tâches indépendantes et suivre le nombre de tâches terminées.

Avoid: Pour un choix unique, utiliser bpm.radioGroup.

## Related

[bpm.checkbox](https://blueprint-modular.com/composants/checkbox.md)

[Live demo](https://blueprint-modular.com/composants/checklist) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
