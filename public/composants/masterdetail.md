# bpm.masterDetail

Responsive master-detail view: a list and the selected record. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Vue liste + détail responsive (recherche, mobile).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.masterDetail({ items: [{ id: "1", name: "Marie Durand" }, { id: "2", name: "Paul Martin" }], columns: [{ key: "name", label: "Nom" }], renderDetail: (item) => <div>{String(item.name)}</div>, onSelect: setSelected })
```

## Props

A star marks a required prop.

```ts
items*: T[]
  columns*: MasterDetailColumn<T>[]
  renderDetail*: (item: T) => React.ReactElement
  selectedId?: string
  onSelect*: (item: T) => void
  idKey?: string
  searchable?: boolean
  emptyDetailMessage?: string
  splitRatio?: number
  className?: string
```

## Types

```ts
interface MasterDetailColumn<T> {
  key: string;
  label: string;
  render?: (value: unknown, row: T) => React.ReactNode;
}
```

## When to use it

Parcourir une collection et consulter le détail de la sélection sans changer de page (liste + détail liés).

Avoid: Colonnes indépendantes (bpm.column) ou gestion CRUD complète (bpm.crud).

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.drawer](https://blueprint-modular.com/composants/drawer.md) · [bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md)

## Field use

Referenced in 112 generated applications, 110 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/masterdetail) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
