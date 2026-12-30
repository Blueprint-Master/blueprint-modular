# bpm.fileUploader

File upload. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Upload de fichier(s).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.fileUploader({ accept: "image/*", multiple: true, maxSizeBytes: 5000000, onFiles: handleFiles })
```

## Props

A star marks a required prop.

```ts
accept?: string
  multiple?: boolean
  maxSizeBytes?: number
  onFiles?: (files: File[]) => void
  disabled?: boolean
  label?: string
```

## When to use it

Joindre un ou plusieurs fichiers à une entité (pièce jointe, justificatif, import).

Avoid: Saisie de texte structuré (bpm.jsonEditor) ; prévisualisation (bpm.filePreview).

## Related

[bpm.filePreview](https://blueprint-modular.com/composants/filepreview.md) · [bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.button](https://blueprint-modular.com/composants/button.md)

[Live demo](https://blueprint-modular.com/composants/fileuploader) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
