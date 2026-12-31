# bpm.activityFeed

Activity feed with avatars and relative dates. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Fil d'activité avec avatars et dates relatives.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.activityFeed({ activities: [ { id: "1", actor: "Alice", action: "a validé", target: "le devis DV-001", timestamp: new Date().toISOString(), color: "success" }, ], maxItems: 10, onLoadMore: () => fetchMore(), compact: true, })
```

## Props

A star marks a required prop.

```ts
activities*: ActivityItem[]  — Liste des activités à afficher (ordre = ordre d'affichage).
  maxItems?: number  — Limite d'affichage ; au-delà, le bouton « Charger plus » apparaît si onLoadMore est défini.
  onLoadMore?: () => void  — Déclenché au clic sur « Charger plus » lorsque activities.length > maxItems.
  emptyMessage?: string  — Texte centré affiché quand `activities` est vide. Défaut : « Aucune activité récente. »
  compact?: boolean  — Mode compact : lignes plus serrées et avatars plus petits. Défaut : `false`.
  className?: string  — Classes CSS additionnelles sur le conteneur `.bpm-activity-feed`. Défaut : `""`.
```

## Types

```ts
interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  icon?: string;
  color?: "default" | "info" | "success" | "warning" | "error";
}
```

## When to use it

Flux d'activité récent avec acteurs (avatars) et dates relatives : qui a fait quoi, quand.

Avoid: Historique d'audit d'une instance précise (bpm.timeline) ou notifications actionnables (bpm.notificationCenter).

## Related

[bpm.avatar](https://blueprint-modular.com/composants/avatar.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.notificationCenter](https://blueprint-modular.com/composants/notificationcenter.md)

## Field use

Referenced in 191 generated applications, 176 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/activityfeed) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
