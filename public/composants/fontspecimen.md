# bpm.fontSpecimen

Font specimen for title, text and figures. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Comparer une phrase dans les rôles titre, texte et chiffres de la charte active.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.fontSpecimen({sample:"Équinoxe",numbers:"17:42"})
```

## Props

A star marks a required prop.

```ts
sample*: string
  numbers?: string
  size?: number
```

## When to use it

Comparer une phrase dans les rôles titre, texte et chiffres de la charte active.

Avoid: Pour une édition de police, utiliser un éditeur spécialisé. Pour un titre seul, utiliser bpm.title.

## Related

[bpm.title](https://blueprint-modular.com/composants/title.md)

[Live demo](https://blueprint-modular.com/composants/fontspecimen) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
