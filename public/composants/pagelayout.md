# bpm.pageLayout

Page layout with a collapsible sidebar and content area. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Layout avec sidebar repliable, titre et zone de contenu.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.pageLayout({ title: "Mon App", items: [{ key: "home", label: "Accueil", icon: "home" }], currentItem: "home", onNavigate: setPage, children: <Content /> })
```

## Props

A star marks a required prop.

```ts
title*: string
  items*: SidebarItem[]
  currentItem*: string
  onNavigate*: (key: string) => void
  children*: React.ReactNode
  defaultCollapsed?: boolean
  renderIcon?: (name: string, size: number) => React.ReactNode  — Optional local renderer for decorative navigation and menu icons.
  theme?: "light" | "dark"  — Thème courant (optionnel). Si fourni avec onThemeChange, affiche le bouton thème en bas de la sidebar (aligné .Maker).
  onThemeChange?: (theme: "light" | "dark") => void  — Callback changement de thème (clair ↔ sombre). Affiche le bouton thème en bas si défini.
  brandLogo?: React.ReactNode
  brandEyebrow?: string
  activeItemStyle?: "soft" | "solid"
  footer?: React.ReactNode
```

## Types

```ts
interface SidebarItem {
  /** Clé unique de l’entrée. */
  key: string;
  /** Libellé affiché (mode expanded). */
  label: string;
  /** Nom de l’icône Material Symbol (snake_case), ex: "dashboard", "inventory_2", "widgets". Voir https://fonts.google.com/icons (weight 200). */
  icon: string;
}
```

## When to use it

Ossature d'écran applicatif : sidebar de navigation repliable, titre, zone de contenu.

Avoid: Pages sans navigation latérale (bpm.topNav seul) ou sous-zones (bpm.container).

## Related

[bpm.topNav](https://blueprint-modular.com/composants/topnav.md) · [bpm.breadcrumb](https://blueprint-modular.com/composants/breadcrumb.md) · [bpm.container](https://blueprint-modular.com/composants/container.md)

## Field use

Referenced in 490 generated applications, 450 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/pagelayout) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
