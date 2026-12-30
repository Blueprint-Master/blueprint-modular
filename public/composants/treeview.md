# bpm.treeview

Tree view with collapsible, selectable nodes. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Arbre de nœuds repliables et sélectionnables.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.treeview({ nodes: [{ id: "1", label: "Parent", children: [{ id: "1.1", label: "Enfant" }] }], onSelect: handleSelect })
```

## Props

A star marks a required prop.

```ts
nodes?: TreeviewNode[]
  onSelect?: (node: TreeviewNode) => void
  selectedId?: string | null
  className?: string
```

## Types

```ts
interface TreeviewNode {
  id: string;
  label: React.ReactNode;
  children?: TreeviewNode[];
  defaultOpen?: boolean;
}
```

## When to use it

Hiérarchie de nœuds explorables (arborescence de dossiers, taxonomie, relations parent-enfant).

Avoid: Hiérarchie d'acteurs (bpm.orgChart) ou liste plate (bpm.table).

## Related

[bpm.masterDetail](https://blueprint-modular.com/composants/masterdetail.md) · [bpm.drawer](https://blueprint-modular.com/composants/drawer.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.accordion](https://blueprint-modular.com/composants/accordion.md)

## Field use

Referenced in 2 generated applications, 2 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/treeview) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
