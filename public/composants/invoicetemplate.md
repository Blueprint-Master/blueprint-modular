# bpm.invoiceTemplate

Printable A4 invoice with line items, VAT and computed totals. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Modèle de facture A4 prêt pour impression avec lignes, TVA et totaux calculés automatiquement.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.invoiceTemplate({ issuer: "Ma Société", client: "Client SA", lines: [{ label: "Service", qty: 2, unitPrice: 100 }] })
```

## Props

A star marks a required prop.

```ts
title?: string
  issuer*: string
  client*: string
  lines*: InvoiceLine[]
  taxRate?: number
  invoiceNo?: string
  date?: string
  className?: string
```

## Types

```ts
interface InvoiceLine {
  label: string;
  qty: number;
  unitPrice: number;
}
```

## When to use it

Composer un document de facturation avec émetteur, destinataire, quantités, prix unitaires et taux de taxe unique.

Avoid: Pour plusieurs taux ou un calcul réglementaire complexe, préparer les calculs en amont et employer une mise en page dédiée.

## Related

[bpm.printLayout](https://blueprint-modular.com/composants/printlayout.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md)

[Live demo](https://blueprint-modular.com/composants/invoicetemplate) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
