# bpm.flowDiagram

Interactive state and transition diagram. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Diagramme d'états et transitions interactif (SVG).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.flowDiagram({ states: [{ value: "pending", label: "En attente" }, { value: "approved", label: "Validée", color: "success", terminal: true }], transitions: [{ from: "pending", to: "approved", label: "Valider" }], currentState: "pending", onTransition: handleTransition })
```

## Props

A star marks a required prop.

```ts
states*: FlowDiagramState[]
  transitions*: FlowDiagramTransition[]
  currentState?: string
  onTransition?: (from: string, to: string) => void
  direction?: "horizontal" | "vertical"
  className?: string
```

## Types

```ts
interface FlowDiagramState {
  value: string;
  label: string;
  color?: "default" | "info" | "success" | "warning" | "error";
  terminal?: boolean;
}
interface FlowDiagramTransition {
  from: string | string[];
  to: string;
  label: string;
}
```

## When to use it

Visualiser un processus : états et transitions (miroir du Workflow Ω), avec état courant éventuel.

Avoid: Progression personnelle dans un parcours (bpm.stepper) ou hiérarchie (bpm.orgChart, bpm.treeview).

## Related

[bpm.statusTracker](https://blueprint-modular.com/composants/statustracker.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.decisionTree](https://blueprint-modular.com/composants/decisiontree.md) · [bpm.stepper](https://blueprint-modular.com/composants/stepper.md) · [bpm.timeline](https://blueprint-modular.com/composants/timeline.md)

[Live demo](https://blueprint-modular.com/composants/flowdiagram) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
