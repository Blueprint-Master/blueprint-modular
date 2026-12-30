# bpm.emptyState

Empty state with title, description and action. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*État vide (aucune donnée).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.emptyState({ title: "Aucune commande", description: "Créez votre première commande.", action: bpm.button({ children: "Nouvelle commande", onClick: createOrder }) })
```

## Props

A star marks a required prop.

```ts
title?: string
  description?: React.ReactNode
  icon?: React.ReactNode
  action?: React.ReactNode
  className?: string
```

## When to use it

Collection vide : expliquer l'absence de données et proposer l'action qui la comble (créer, importer).

Avoid: Chargement en cours (bpm.skeleton) ou absence ponctuelle minime (bpm.empty).

## Related

[bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.crud](https://blueprint-modular.com/composants/crud.md)

## Field use

Referenced in 449 generated applications, 432 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/emptystate) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
