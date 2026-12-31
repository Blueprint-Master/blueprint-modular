# bpm.title

Main level 1 heading. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Titre principal de niveau 1 (children uniquement).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.title({ children: "Rapport" })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
```

## When to use it

Annoncer le titre principal de la page avec children uniquement.

Avoid: Mettre en avant une valeur de données (bpm.metric ou bpm.labelValue).

## Related

[bpm.text](https://blueprint-modular.com/composants/text.md) · [bpm.divider](https://blueprint-modular.com/composants/divider.md) · [bpm.pageLayout](https://blueprint-modular.com/composants/pagelayout.md)

## Field use

Referenced in 2 generated applications, 2 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/title) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
