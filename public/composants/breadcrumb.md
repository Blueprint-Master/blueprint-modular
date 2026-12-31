# bpm.breadcrumb

Breadcrumb trail. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Fil d'Ariane.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.breadcrumb({ items: [{ label: "Accueil", href: "/" }, { label: "Produits" }] })
```

## Props

A star marks a required prop.

```ts
items?: BreadcrumbItem[]
  separator?: string
  className?: string
```

## Types

```ts
interface BreadcrumbItem {
  label: string;
  href?: string;
}
```

## When to use it

Situer l'écran dans la hiérarchie (liste → détail → sous-détail) et permettre de remonter.

Avoid: Navigation horizontale entre sections de même niveau (bpm.topNav, bpm.tabs).

## Related

[bpm.pageLayout](https://blueprint-modular.com/composants/pagelayout.md) · [bpm.topNav](https://blueprint-modular.com/composants/topnav.md) · [bpm.breadcrumbs](https://blueprint-modular.com/composants/breadcrumbs.md) · [bpm.tabs](https://blueprint-modular.com/composants/tabs.md)

[Live demo](https://blueprint-modular.com/composants/breadcrumb) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
