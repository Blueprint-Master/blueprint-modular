# bpm.pdfViewer

PDF viewer. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Visualiseur PDF (iframe).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.pdfViewer({ src: pdfLocal, title: "Rapport annuel", height: 600 })
```

## Props

A star marks a required prop.

```ts
src*: string
  title?: string
  width?: number | string
  height?: number | string
  className?: string
```

## When to use it

Consulter un document PDF attaché (contrat, facture, rapport) sans quitter l'application.

Avoid: Aperçu multi-format (bpm.filePreview) ou contenu éditable.

## Related

[bpm.drawer](https://blueprint-modular.com/composants/drawer.md) · [bpm.fileUploader](https://blueprint-modular.com/composants/fileuploader.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.filePreview](https://blueprint-modular.com/composants/filepreview.md)

[Live demo](https://blueprint-modular.com/composants/pdfviewer) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
