# bpm.accordion

Accordion with collapsible sections. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Accordéon (sections repliables).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.accordion({ sections: [{ title: "Livraison", content: "Delai 48h." }] })
```

## Props

A star marks a required prop.

```ts
sections?: AccordionSection[]
  allowMultiple?: boolean
  defaultOpenIds?: string[]
  className?: string
```

## Types

```ts
interface AccordionSection {
  id?: string;
  title: React.ReactNode;
  content: React.ReactNode;
}
```

## When to use it

Série de sections repliables homogènes (FAQ, groupes de paramètres) dont une seule importe à la fois.

Avoid: Vues alternatives de même rang (bpm.tabs) ou un seul bloc repliable (bpm.expander).

## Related

[bpm.text](https://blueprint-modular.com/composants/text.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md)

## Field use

Referenced in 13 generated applications, 13 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/accordion) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
