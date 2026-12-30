# bpm.relationGraph

Interactive relationship graph with force, grid or circular layout. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphe relationnel SVG interactif avec layouts force/grille/circulaire, zoom, panoramique et drag-and-drop des nœuds.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.relationGraph({ nodes: [{ id: "1", label: "A" }, { id: "2", label: "B" }], edges: [{ from: "1", to: "2" }], layout: "force" })
```

## Props

A star marks a required prop.

```ts
nodes*: GraphNode[]
  edges*: GraphEdge[]
  layout?: RelationGraphLayout
  width?: number
  height?: number
  className?: string
```

## Types

```ts
interface GraphNode {
  id: string;
  label: string;
  width?: number;
  height?: number;
}
interface GraphEdge {
  from: string;
  to: string;
}
type RelationGraphLayout = "force" | "grid" | "circular";
```

## When to use it

Explorer les liens entre entités d’un réseau dont plusieurs chemins sont possibles.

Avoid: Une hiérarchie à parent unique se parcourt avec bpm.treeview.

## Related

[bpm.drawer](https://blueprint-modular.com/composants/drawer.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.orgChart](https://blueprint-modular.com/composants/orgchart.md) · [bpm.treeview](https://blueprint-modular.com/composants/treeview.md)

[Live demo](https://blueprint-modular.com/composants/relationgraph) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
