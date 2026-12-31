# bpm.nfcBadge

NFC tag badge. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Badge / tag NFC (statut Scannable, etc.).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.nfcBadge({ label: "Actif", variant: "success" })
```

## Props

A star marks a required prop.

```ts
label?: string
  variant?: "default" | "primary" | "success"
  className?: string
```

## When to use it

Afficher le statut communiqué par un lecteur NFC lors d’un inventaire ou d’un pointage.

Avoid: Identification visuelle scannable par caméra (bpm.qrCode, bpm.barcode).

## Related

[bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.toast](https://blueprint-modular.com/composants/toast.md) · [bpm.qrCode](https://blueprint-modular.com/composants/qrcode.md) · [bpm.barcode](https://blueprint-modular.com/composants/barcode.md)

[Live demo](https://blueprint-modular.com/composants/nfcbadge) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
