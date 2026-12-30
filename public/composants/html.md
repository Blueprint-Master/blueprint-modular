# bpm.html

Raw HTML content in an iframe. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Contenu HTML brut (iframe).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.html({ html: "<p>Contenu <strong>HTML</strong></p>" })
```

## Props

A star marks a required prop.

```ts
html*: string  — HTML brut à afficher (équivalent st.html). À n'utiliser qu'avec du contenu de confiance ou sanitized.
  className?: string
  style?: React.CSSProperties
```

## When to use it

Intégrer un contenu HTML externe isolé (iframe) : widget tiers, page embarquée.

Avoid: Contenu rédactionnel (bpm.markdown) ou code à montrer (bpm.codeBlock) ; jamais de HTML non fiable sans sandbox.

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.container](https://blueprint-modular.com/composants/container.md) · [bpm.markdown](https://blueprint-modular.com/composants/markdown.md)

[Live demo](https://blueprint-modular.com/composants/html) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
