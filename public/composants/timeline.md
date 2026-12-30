# bpm.timeline

Timeline of dated events, grouped by date. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Frise chronologique (événements ISO, groupement par date, fil vertical).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.timeline({ events: [{ date: "2026-06-01", title: "Création", description: "Dossier ouvert" }] })
```

## Props

A star marks a required prop.

```ts
events?: TimelineEvent[]  — Nouvelle API — fil chronologique riche.
  items?: TimelineItem[]  — Ancienne API — conservée pour compatibilité.
  maxItems?: number
  sortOrder?: "asc" | "desc"
  groupByDate?: boolean
  className?: string
```

## Types

```ts
interface TimelineEvent {
  date: string;
  title: string;
  description?: string;
  actor?: string;
  icon?: string;
  color?: "default" | "info" | "success" | "warning" | "error";
  metadata?: Record<string, string>;
}
interface TimelineItem {
  id?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  date?: string;
  status?: "done" | "current" | "upcoming";
}
```

## When to use it

Historique ordonné d'événements datés : audit d'une instance, jalons d'un dossier.

Avoid: Flux social avec acteurs (bpm.activityFeed) ou suivi d'étapes normées (bpm.statusTracker).

## Related

[bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.statusTracker](https://blueprint-modular.com/composants/statustracker.md) · [bpm.activityFeed](https://blueprint-modular.com/composants/activityfeed.md)

## Field use

Referenced in 140 generated applications, 135 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/timeline) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
