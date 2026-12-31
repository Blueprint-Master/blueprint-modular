# bpm.filePreview

File preview for images, PDF, text and code. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Aperçu de fichier (image, PDF, texte/code).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.filePreview({ url: "/files/doc.pdf", filename: "doc.pdf", showDownload: true })
```

## Props

A star marks a required prop.

```ts
url*: string
  filename*: string
  mimeType?: string
  height?: string | number
  showDownload?: boolean
  className?: string
  file_url?: string  — Props snake_case (API Python) — normalisées en interne
  file_name?: string
  mime_type?: string
  show_download?: boolean
  class_name?: string
```

## When to use it

Aperçu adaptatif d'un fichier selon son type (image, PDF, texte/code) : vérification avant/après upload.

Avoid: Type connu et unique (bpm.image, bpm.pdfViewer, bpm.codeBlock directement).

## Related

[bpm.fileUploader](https://blueprint-modular.com/composants/fileuploader.md) · [bpm.drawer](https://blueprint-modular.com/composants/drawer.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.codeBlock](https://blueprint-modular.com/composants/codeblock.md)

[Live demo](https://blueprint-modular.com/composants/filepreview) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
