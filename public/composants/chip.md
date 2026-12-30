# bpm.chip

Chip or pill. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Pastille / chip.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.chip({ label: "React", variant: "primary", onDelete: () => removeTag("React") })
```

## Props

A star marks a required prop.

```ts
label*: React.ReactNode
  onDelete?: () => void
  onClick?: () => void
  variant?: ChipVariant
  disabled?: boolean
  className?: string
```

## Types

```ts
type ChipVariant = "default" | "primary" | "outline";
```

## When to use it

Pastille interactive : tag, filtre actif révocable, sélection multiple visible.

Avoid: Statut de workflow non interactif (bpm.badge).

## Related

[bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md) · [bpm.autocomplete](https://blueprint-modular.com/composants/autocomplete.md) · [bpm.input](https://blueprint-modular.com/composants/input.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md)

## Field use

Referenced in 37 generated applications, 35 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/chip) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
