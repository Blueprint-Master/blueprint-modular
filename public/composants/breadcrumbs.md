# bpm.breadcrumbs

Breadcrumb trail with custom separator and automatic collapsing. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Fil d’Ariane avancé avec séparateur personnalisable et réduction automatique si trop d’entrées.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.breadcrumbs({ items: [{ label: "Accueil", href: "/" }, { label: "Catégorie" }, { label: "Article" }], maxItems: 4 })
```

## Props

A star marks a required prop.

```ts
items*: BreadcrumbsItem[]
  separator?: React.ReactNode
  maxItems?: number
  className?: string
```

## Types

```ts
interface BreadcrumbsItem {
  label: string;
  href?: string;
  onClick?: () => void;
}
```

## When to use it

Indiquer le chemin vers la vue courante et réduire les niveaux intermédiaires lorsque la place manque.

Avoid: Pour naviguer entre vues de même rang, employer bpm.tabs.

## Related

[bpm.drillDown](https://blueprint-modular.com/composants/drilldown.md) · [bpm.title1](https://blueprint-modular.com/composants/title1.md) · [bpm.breadcrumb](https://blueprint-modular.com/composants/breadcrumb.md) · [bpm.tabs](https://blueprint-modular.com/composants/tabs.md)

[Live demo](https://blueprint-modular.com/composants/breadcrumbs) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
