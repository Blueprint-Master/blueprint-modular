# bpm.barcode

Barcode (EAN-13, Code 128). Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Code-barres (EAN-13, Code 128).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.barcode({ value: "ABC123456", format: "CODE128", height: 60 })
```

## Props

A star marks a required prop.

```ts
value*: string
  format?: "EAN13" | "CODE128"
  height?: number
  width?: number
  lineColor?: string
  background?: string
  className?: string
```

## When to use it

Encoder localement un identifiant logistique en EAN-13 ou Code 128 B pour une étiquette à scanner.

Avoid: Lien ou contenu riche à encoder (bpm.qrCode) ou identifiant à lire par un humain (bpm.labelValue).

## Related

[bpm.qrCode](https://blueprint-modular.com/composants/qrcode.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.invoiceTemplate](https://blueprint-modular.com/composants/invoicetemplate.md)

[Live demo](https://blueprint-modular.com/composants/barcode) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
