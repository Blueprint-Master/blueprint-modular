# bpm.theme

Light and dark theme switch. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Bascule thème clair / sombre.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.theme({ variant: "toggle", label: "Mode sombre" })
```

## Props

A star marks a required prop.

```ts
variant?: ThemeVariant  — Type de contrôle : interrupteur (toggle) ou liste (select).
  label?: React.ReactNode  — Label à côté du toggle (variant toggle uniquement).
  lightLabel?: string  — Libellé option "Clair" (variant select).
  darkLabel?: string  — Libellé option "Sombre" (variant select).
  className?: string
```

## Types

```ts
type ThemeVariant = "toggle" | "select";
```

## When to use it

Basculer la préférence d'affichage clair/sombre de l'application.

Avoid: Tout réglage métier — la bascule ne touche que la présentation (AppSpecMeta.theme).

## Related

[bpm.topNav](https://blueprint-modular.com/composants/topnav.md) · [bpm.pageLayout](https://blueprint-modular.com/composants/pagelayout.md) · [bpm.toggle](https://blueprint-modular.com/composants/toggle.md)

[Live demo](https://blueprint-modular.com/composants/theme) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
