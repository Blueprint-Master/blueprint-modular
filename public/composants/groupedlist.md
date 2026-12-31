# bpm.groupedList

List grouped automatically by a key. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Liste générique avec regroupement automatique par clé, en-têtes de groupe personnalisables et sections repliables.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.groupedList({ items: [{ name: "Marie", department: "Finance" }, { name: "Paul", department: "Ventes" }], groupBy: "department", renderItem: (user) => <span>{String(user.name)}</span>, collapsible: true })
```

## Props

A star marks a required prop.

```ts
items*: T[]
  groupBy*: keyof T
  renderItem*: (item: T, index: number) => React.ReactNode
  renderGroupHeader?: (key: string, count: number) => React.ReactNode
  sortGroups?: "asc" | "desc"
  collapsible?: boolean
  defaultCollapsed?: boolean
```

## When to use it

Répartir des éléments sous des en-têtes de groupe, avec sections repliables au besoin.

Avoid: Pour agréger des valeurs à deux dimensions, utiliser bpm.pivotTable.

## Related

[bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.inlineEdit](https://blueprint-modular.com/composants/inlineedit.md) · [bpm.accordion](https://blueprint-modular.com/composants/accordion.md)

[Live demo](https://blueprint-modular.com/composants/groupedlist) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
