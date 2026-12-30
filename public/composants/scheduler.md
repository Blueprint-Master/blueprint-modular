# bpm.scheduler

Calendar with day, week and month views, events and resources. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Calendrier/agenda avec vues jour, semaine et mois, gestion d'événements et de ressources.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.scheduler({ view: "week", events: [{ id: "1", title: "Réunion", start: "2024-01-15T10:00", end: "2024-01-15T11:00" }], onEventClick: handleEvent, onSlotClick: handleSlot })
```

## Props

A star marks a required prop.

```ts
view*: "day" | "week" | "month"
  events*: SchedulerEvent[]
  resources?: SchedulerResource[]
  onEventClick*: (ev: SchedulerEvent) => void
  onSlotClick*: (dayStart: Date, hour: number) => void
  startHour?: number
  endHour?: number
  locale?: string  — Locale BCP-47 des dates ET des libellés de navigation. Absente = locale du moteur (comportement historique).
  labels?: SchedulerNavLabels  — Surcharge des trois mots que `Intl` ne rend pas. Absente = dérivée de `locale`.
```

## Types

```ts
type SchedulerEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  resourceId?: string;
  color?: string;
};
type SchedulerResource = {
  id: string;
  label: string;
};
type SchedulerNavLabels = {
  prev?: string;
  today?: string;
  next?: string;
};
```

## When to use it

Agenda autoporteur d'événements positionnés dans le temps (jour/semaine/mois) : afficher, créer au clic sur un créneau, répartir par ressource.

Avoid: Planning de tâches à dépendances (bpm.gantt) ou historique chronologique en lecture seule (bpm.timeline).

## Related

[bpm.timeline](https://blueprint-modular.com/composants/timeline.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.drawer](https://blueprint-modular.com/composants/drawer.md)

## Field use

Referenced in 228 generated applications, 210 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/scheduler) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
