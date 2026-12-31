# bpm.codeEditor

Simple code editor. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Éditeur de code (textarea avec valeur, onChange, readOnly).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.codeEditor({ value: code, onChange: setCode, language: "json", height: 400 })
```

## Props

A star marks a required prop.

```ts
value*: string
  onChange*: (value: string) => void
  language?: string
  readOnly?: boolean
  height?: string | number
  placeholder?: string
  className?: string
```

## When to use it

Saisir ou modifier du code/texte technique (script, template, expression).

Avoid: Lecture seule (bpm.codeBlock), JSON structuré validé (bpm.jsonEditor), prose (bpm.textarea).

## Related

[bpm.codeBlock](https://blueprint-modular.com/composants/codeblock.md) · [bpm.diffViewer](https://blueprint-modular.com/composants/diffviewer.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.jsonEditor](https://blueprint-modular.com/composants/jsoneditor.md)

[Live demo](https://blueprint-modular.com/composants/codeeditor) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
