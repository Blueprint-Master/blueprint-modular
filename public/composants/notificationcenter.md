# bpm.notificationCenter

Notification list with read and unread states. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Liste de notifications (lu/non lu, marquage, suppression).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.notificationCenter({ notifications, onMarkRead: markRead, onDismiss: dismiss })
```

## Props

A star marks a required prop.

```ts
notifications*: NotificationItem[]
  onMarkRead*: (id: string) => void
  onMarkAllRead?: () => void
  onDismiss?: (id: string) => void
  maxVisible?: number
  emptyMessage?: string
  className?: string
  maxWidth?: number | string
  onItemClick?: (id: string) => void
```

## Types

```ts
interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  timestamp: string;
  read: boolean;
  actionLabel?: string;
  onAction?: () => void;
}
```

## When to use it

Centre de notifications persistant : lu/non-lu, marquage, suppression — la mémoire des EventEffects notify.

Avoid: Confirmation immédiate d'action (bpm.toast) ou flux d'activité d'équipe (bpm.activityFeed).

## Related

[bpm.toast](https://blueprint-modular.com/composants/toast.md) · [bpm.topNav](https://blueprint-modular.com/composants/topnav.md) · [bpm.activityFeed](https://blueprint-modular.com/composants/activityfeed.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md)

## Field use

Referenced in 209 generated applications, 206 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/notificationcenter) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
