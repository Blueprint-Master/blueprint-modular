# bpm.qrCode

QR code for a URL, vCard or text. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*QR Code (URL, vCard, texte).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.qrCode({ value: "https://example.com", size: 150, fgColor: "#000" })
```

## Props

A star marks a required prop.

```ts
value*: string
  size?: number
  fgColor?: string
  bgColor?: string
  className?: string
```

## When to use it

Encoder un lien ou un contenu (URL, vCard, texte) à destination d'un scan mobile : passerelle écran→téléphone.

Avoid: Identifiant logistique normé (bpm.barcode) ou information à lire à l'œil.

## Related

[bpm.barcode](https://blueprint-modular.com/composants/barcode.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.nfcBadge](https://blueprint-modular.com/composants/nfcbadge.md)

[Live demo](https://blueprint-modular.com/composants/qrcode) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
