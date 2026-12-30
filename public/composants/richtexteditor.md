# bpm.richTextEditor

Rich text (WYSIWYG) editor. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Éditeur WYSIWYG contentEditable avec barre d'outils (gras, italique, titres, listes, liens, images) et export HTML/Markdown.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.richTextEditor({ value: content, onChange: ({ html }) => setContent(html), placeholder: "Rédigez ici..." })
```

## Props

A star marks a required prop.

```ts
defaultHtml?: string
  value?: string
  onChange?: (payload: { html: string; markdown: string }) => void
  format?: RichTextExportFormat
  minHeight?: number
  maxHeight?: number
  readOnly?: boolean
  placeholder?: string
  className?: string
```

## Types

```ts
type RichTextExportFormat = "html" | "markdown";
```

## When to use it

Éditer un texte avec titres, listes et liens et récupérer le résultat en HTML ou en Markdown.

Avoid: Pour une valeur sans mise en forme, préférer bpm.textarea.

## Related

[bpm.filePreview](https://blueprint-modular.com/composants/filepreview.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.textarea](https://blueprint-modular.com/composants/textarea.md) · [bpm.markdown](https://blueprint-modular.com/composants/markdown.md) · [bpm.codeEditor](https://blueprint-modular.com/composants/codeeditor.md)

[Live demo](https://blueprint-modular.com/composants/richtexteditor) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
