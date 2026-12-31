# bpm.topNav

Top navigation bar. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Barre de navigation supérieure (titre + liens).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.topNav({ title: "Mon App", titleHref: "/", items: [{ label: "Accueil", href: "/" }, { label: "Aide", onClick: showHelp }] })
```

## Props

A star marks a required prop.

```ts
title?: React.ReactNode
  titleHref?: string
  items?: TopNavItem[]
  className?: string
```

## Types

```ts
interface TopNavItem {
  label: string;
  href?: string;
  onClick?: () => void;
  /** Sélection du bouton pour une navigation locale, sans changement de page. */
  pressed?: boolean;
}
```

## When to use it

Navigation principale horizontale entre les sections de premier niveau de l'application.

Avoid: Hiérarchie profonde (bpm.breadcrumb) ou navigation lourde multi-niveaux (sidebar de bpm.pageLayout).

## Related

[bpm.pageLayout](https://blueprint-modular.com/composants/pagelayout.md) · [bpm.theme](https://blueprint-modular.com/composants/theme.md) · [bpm.avatar](https://blueprint-modular.com/composants/avatar.md) · [bpm.breadcrumb](https://blueprint-modular.com/composants/breadcrumb.md)

[Live demo](https://blueprint-modular.com/composants/topnav) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
