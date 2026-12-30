# bpm.gantt

Gantt chart with tasks, dependencies, groups and a today line. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Diagramme de Gantt avec tâches, dépendances, groupes et ligne du jour.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.gantt({ tasks: [{ id: "t1", label: "Cadrage", start: "2026-01-05", end: "2026-01-09", progress: 100 }, { id: "t2", label: "Réalisation", start: "2026-01-12", end: "2026-01-30", dependencies: ["t1"] }], viewMode: "week", onTaskClick: handleClick, showDependencies: true })
```

## Props

A star marks a required prop.

```ts
tasks*: GanttTask[]
  viewMode*: "day" | "week" | "month"
  onTaskClick*: (task: GanttTask) => void
  showDependencies?: boolean
  todayLine?: boolean
```

## Types

```ts
type GanttTask = {
  id: string;
  label: string;
  start: string;
  end: string;
  progress?: number;
  color?: string;
  dependencies?: string[];
  group?: string;
};
```

## When to use it

Planifier et suivre des tâches datées avec dépendances et jalons sur un axe temporel : qui fait quoi, quand, dans quel ordre.

Avoid: Historique d'événements passés en lecture seule (bpm.timeline) ou agenda d'événements ponctuels (bpm.scheduler).

## Related

[bpm.statusTracker](https://blueprint-modular.com/composants/statustracker.md) · [bpm.timeline](https://blueprint-modular.com/composants/timeline.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.table](https://blueprint-modular.com/composants/table.md)

[Live demo](https://blueprint-modular.com/composants/gantt) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
