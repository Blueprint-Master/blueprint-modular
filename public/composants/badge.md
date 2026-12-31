# bpm.badge

Status badge or label. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Badge / étiquette (success, warning, etc.).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.badge({ children: "En cours", variant: "warning" })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode  — PARENT: bpm.table (colonne statut) | bpm.metric | bpm.card. INTERDIT: texte long >20 chars — utiliser bpm.chip. ASSOCIÉ: bpm.table, bpm.metric, bpm.statusBox.
  variant?: BadgeVariant  — Style / couleur du badge. Valeurs : 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'. Default: 'default'.
  className?: string
  size?: "sm" | "md" | "lg"  — Taille du badge. 'sm' (défaut) | 'md' | 'lg'. Additif — n'affecte pas le rendu existant.
```

## Types

```ts
type BadgeVariant = "default" | "primary" | "success" | "warning" | "error" | "info";
```

## When to use it

Statut ponctuel d'une instance : valeur d'énumération (WorkflowState) dont la couleur porte la sémantique d'état.

Avoid: Élément cliquable ou filtre (bpm.chip), message système (bpm.message), bloc de statut détaillé (bpm.statusBox).

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.timeline](https://blueprint-modular.com/composants/timeline.md) · [bpm.chip](https://blueprint-modular.com/composants/chip.md) · [bpm.statusBox](https://blueprint-modular.com/composants/statusbox.md)

## Field use

Referenced in 505 generated applications, 461 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/badge) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
