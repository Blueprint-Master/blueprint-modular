# bpm.textarea

Multi-line text input. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Zone de texte multiligne.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.textarea({ label: "Commentaire", value: comment, onChange: setComment, rows: 4 })
```

## Props

A star marks a required prop.

```ts
label?: string
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  rows?: number
  disabled?: boolean
  inverted?: boolean  — Couleur inversée : fond sombre, texte blanc (style zone type PJ).
  className?: string
```

## When to use it

Saisir un texte long multiligne : description, commentaire, note.

Avoid: Champ court (bpm.input), code (bpm.codeEditor), prompt IA (bpm.promptInput).

## Related

[bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.markdown](https://blueprint-modular.com/composants/markdown.md)

## Field use

Referenced in 13 generated applications, 11 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/textarea) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
