# bpm.page

Page container. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Conteneur page (core).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.page({ children: bpm.title({ children: "Rapport" }) })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
```

## When to use it

Centrer une courte page de lecture dans une colonne à largeur limitée.

Avoid: Pour une application avec navigation et panneaux persistants, préférer bpm.pageLayout.

## Related

[bpm.title](https://blueprint-modular.com/composants/title.md) · [bpm.text](https://blueprint-modular.com/composants/text.md)

[Live demo](https://blueprint-modular.com/composants/page) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
