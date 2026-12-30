# bpm.statusTracker

Status tracker with completed, current, pending and error steps. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Suivi de statut réel (barre, étapes completed/current/pending/error).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.statusTracker({ stages: [{ label: "Reçu", status: "completed" }, { label: "En cours", status: "current" }, { label: "Livré", status: "pending" }] })
```

## Props

A star marks a required prop.

```ts
stages*: StatusTrackerStage[]
  direction?: "horizontal" | "vertical"
  compact?: boolean
  className?: string
```

## Types

```ts
interface StatusTrackerStage {
  label: string;
  status: "completed" | "current" | "pending" | "error";
  date?: string;
  actor?: string;
  description?: string;
}
```

## When to use it

Position réelle d'une instance dans un processus à étapes normées (commande, dossier) : completed/current/pending/error.

Avoid: Parcours de saisie piloté par l'utilisateur (bpm.stepper) ou pourcentage continu (bpm.progress).

## Related

[bpm.timeline](https://blueprint-modular.com/composants/timeline.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.stepper](https://blueprint-modular.com/composants/stepper.md)

## Field use

Referenced in 166 generated applications, 161 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/statustracker) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
