# bpm.pagination

Pagination for lists and tables. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Pagination (page, taille, total) pour listes et tableaux.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.pagination({ page: 1, totalPages: 10, onPageChange: setPage, totalItems: 100, pageSize: 10 })
```

## Props

A star marks a required prop.

```ts
page*: number  — Page courante (1-based).
  totalPages*: number  — Nombre total de pages.
  onPageChange*: (page: number) => void  — Callback au changement de page. Reçoit le numéro de page.
  pageSize?: number  — Taille de page (optionnel, pour affichage).
  totalItems?: number  — Nombre total d’éléments (optionnel).
  label?: string  — Libellé optionnel (ex. "Page 1 sur 5").
  className?: string
```

## When to use it

Parcourir une collection paginée : situer la page courante et le volume total.

Avoid: Petites collections affichables en entier ou défilement continu (bpm.scrollContainer).

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.dataExplorer](https://blueprint-modular.com/composants/dataexplorer.md) · [bpm.groupedList](https://blueprint-modular.com/composants/groupedlist.md) · [bpm.crud](https://blueprint-modular.com/composants/crud.md)

## Field use

Referenced in 266 generated applications, 259 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/pagination) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
