# bpm.creationMenu

Create menu opened from a plus button. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Ouvrir un choix de création depuis un bouton plus et rendre le focus à la fermeture.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.creationMenu({label:"Créer",actions:[{id:"hand",label:"À la main"},{id:"assist",label:"Avec assistance"}],onChoose:()=>{}})
```

## Props

A star marks a required prop.

```ts
label*: string
  actions*: { id: string; label: string; disabled?: boolean }[]
  onChoose*: (id: string) => void
  disabled?: boolean
```

## When to use it

Ouvrir un choix de création depuis un bouton plus et rendre le focus à la fermeture.

Avoid: Pour une seule action directe, utiliser bpm.fab.

## Related

[bpm.fab](https://blueprint-modular.com/composants/fab.md)

[Live demo](https://blueprint-modular.com/composants/creationmenu) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
