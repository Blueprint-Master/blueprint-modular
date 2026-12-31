# bpm.stateMachine

State machine visualization with clickable transitions and history. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Visualisation d'une machine à états avec graphe circulaire, transitions cliquables et historique.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.stateMachine({ states: ["A", "B", "C"], transitions: [{ from: "A", to: "B" }], currentState: "A", onTransition: handleTransition })
```

## Props

A star marks a required prop.

```ts
states*: string[]
  transitions*: StateTransition[]
  currentState*: string
  history?: string[]
  onTransition?: (from: string, to: string) => void
  width?: number
  height?: number
  className?: string
```

## Types

```ts
interface StateTransition {
  from: string;
  to: string;
  label?: string;
}
```

## When to use it

Visualiser l’état actuel, les transitions possibles et l’historique d’un processus.

Avoid: Pour un questionnaire dont chaque réponse ouvre une branche, préférer bpm.decisionTree.

## Related

[bpm.timeline](https://blueprint-modular.com/composants/timeline.md) · [bpm.statusTracker](https://blueprint-modular.com/composants/statustracker.md) · [bpm.stepper](https://blueprint-modular.com/composants/stepper.md) · [bpm.relationGraph](https://blueprint-modular.com/composants/relationgraph.md)

[Live demo](https://blueprint-modular.com/composants/statemachine) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
