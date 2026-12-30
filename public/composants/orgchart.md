# bpm.orgChart

Collapsible organization chart. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Organigramme hiérarchique HTML/CSS (repliable).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.orgChart({ nodes: [{ id: "1", name: "CEO" }, { id: "2", name: "CTO", parentId: "1" }], expandable: true })
```

## Props

A star marks a required prop.

```ts
nodes*: OrgChartNode[]
  direction?: "vertical" | "horizontal"
  onNodeClick?: (node: OrgChartNode) => void
  expandable?: boolean
  rootId?: string
  className?: string
```

## Types

```ts
interface OrgChartNode {
  id: string;
  name: string;
  role?: string;
  avatar?: string;
  parentId?: string | null;
  children?: OrgChartNode[];
  metadata?: Record<string, string>;
}
```

## When to use it

Hiérarchie d'acteurs ou d'unités (organigramme) repliable.

Avoid: Arborescence de données génériques (bpm.treeview) ou processus (bpm.flowDiagram).

## Related

[bpm.avatar](https://blueprint-modular.com/composants/avatar.md) · [bpm.drawer](https://blueprint-modular.com/composants/drawer.md) · [bpm.treeview](https://blueprint-modular.com/composants/treeview.md) · [bpm.flowDiagram](https://blueprint-modular.com/composants/flowdiagram.md)

[Live demo](https://blueprint-modular.com/composants/orgchart) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
