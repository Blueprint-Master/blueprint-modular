# bpm.signaturePad

Signature pad with PNG export. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Zone de signature canvas avec export data URL PNG et boutons effacer/enregistrer.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.signaturePad({ width: 400, height: 160, onChangeDataUrl: setSignature })
```

## Props

A star marks a required prop.

```ts
width?: number
  height?: number
  lineColor?: string
  className?: string
  onChangeDataUrl?: (dataUrl: string | null) => void
  practice?: "fr" | "en"  — Dessin temporaire sans enregistrement, sérialisation ni rappel.
```

## When to use it

Recueillir un tracé manuscrit et restituer son image PNG.

Avoid: Pour prouver une identité ou l’intégrité d’un document, employer un service de signature adapté.

## Related

[bpm.confirmModal](https://blueprint-modular.com/composants/confirmmodal.md) · [bpm.filePreview](https://blueprint-modular.com/composants/filepreview.md) · [bpm.fileUploader](https://blueprint-modular.com/composants/fileuploader.md) · [bpm.image](https://blueprint-modular.com/composants/image.md)

[Live demo](https://blueprint-modular.com/composants/signaturepad) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
