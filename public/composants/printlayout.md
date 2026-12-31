# bpm.printLayout

A4 print layout with header, footer and margins. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Mise en page optimisée pour l'impression A4 avec en-tête, pied de page et marges personnalisables.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.printLayout({ children: <Content />, orientation: "portrait", header: <Logo />, footer: "Page 1", marginsMm: { top: 20 } })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
  orientation?: "portrait" | "landscape"
  header?: React.ReactNode
  footer?: React.ReactNode
  marginsMm?: PrintLayoutMarginsMm
  embedded?: boolean  — In an existing document, constrain page rules to this block and avoid a nested main.
  className?: string
```

## Types

```ts
interface PrintLayoutMarginsMm {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}
```

## When to use it

Organiser un document imprimable au format A4 avec orientation, marges et en-têtes définis.

Avoid: Pour une vue de navigation interactive, employer bpm.pageLayout.

## Related

[bpm.invoiceTemplate](https://blueprint-modular.com/composants/invoicetemplate.md) · [bpm.reportPage](https://blueprint-modular.com/composants/reportpage.md)

[Live demo](https://blueprint-modular.com/composants/printlayout) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
