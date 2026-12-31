# bpm.image

Image with alt text, dimensions and object-fit. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Image avec alt, dimensions et object-fit.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.image({ src: "/photo.jpg", alt: "Photo de profil", width: 200, fit: "cover" })
```

## Props

A star marks a required prop.

```ts
src*: string
  alt*: string
  title?: string
  width?: number | string
  height?: number | string
  fit?: "contain" | "cover" | "fill" | "none"
  className?: string
```

## When to use it

Afficher une image avec alt et cadrage maîtrisés : photo d'entité, illustration.

Avoid: Identité d'un acteur (bpm.avatar) ou aperçu de fichier quelconque (bpm.filePreview).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.grid](https://blueprint-modular.com/composants/grid.md) · [bpm.caption](https://blueprint-modular.com/composants/caption.md) · [bpm.avatar](https://blueprint-modular.com/composants/avatar.md) · [bpm.filePreview](https://blueprint-modular.com/composants/filepreview.md)

## Field use

Referenced in 1 generated applications, 1 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/image) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
