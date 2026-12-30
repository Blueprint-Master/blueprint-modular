# bpm.text

Body text. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Texte simple (niveau corps).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.text({ children: "Chiffre d'affaires Q3 : 1,2 M€." })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
  mono?: boolean  — Style inline comme st.text (monospace).
  className?: string
  style?: React.CSSProperties
```

## When to use it

Texte courant : explication, description, contenu rédactionnel.

Avoid: Texte secondaire atténué (bpm.caption) ou contenu riche structuré (bpm.markdown).

## Related

[bpm.title](https://blueprint-modular.com/composants/title.md) · [bpm.caption](https://blueprint-modular.com/composants/caption.md) · [bpm.markdown](https://blueprint-modular.com/composants/markdown.md)

## Field use

Referenced in 3 generated applications, 3 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/text) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
