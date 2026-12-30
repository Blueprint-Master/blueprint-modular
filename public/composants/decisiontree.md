# bpm.decisionTree

Interactive decision tree with questions, actions and results. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Arbre de décision interactif avec questions (losanges), actions et résultats navigables.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.decisionTree({ rootId: "q1", nodes: [{ id: "q1", kind: "question", label: "Montant supérieur à 1 000 € ?", branches: [{ label: "Oui", targetId: "a1" }, { label: "Non", targetId: "r1" }] }, { id: "a1", kind: "action", label: "Demander une validation" }, { id: "r1", kind: "result", label: "Accord direct" }], currentNodeId: "q1", onNodeClick: handleClick })
```

## Props

A star marks a required prop.

```ts
rootId*: string
  nodes*: DecisionNode[]
  currentNodeId?: string
  onNodeClick*: (nodeId: string, branch?: { label: string; targetId: string }) => void
```

## Types

```ts
type DecisionNode = {
  id: string;
  kind: "question" | "action" | "result";
  label: string;
  branches?: { label: string; targetId: string }[];
};
```

## When to use it

Faire parcourir une suite de questions conditionnelles jusqu’à une action ou une conclusion.

Avoid: Une suite d’états persistants et de transitions autorisées relève de bpm.stateMachine.

## Related

[bpm.message](https://blueprint-modular.com/composants/message.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.flowDiagram](https://blueprint-modular.com/composants/flowdiagram.md) · [bpm.stepper](https://blueprint-modular.com/composants/stepper.md)

[Live demo](https://blueprint-modular.com/composants/decisiontree) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
