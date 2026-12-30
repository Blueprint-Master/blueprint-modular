# bpm.alarmPanel

Alarm list sorted by severity, with acknowledge and dismiss. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Liste d’alarmes triée par gravité avec accusé de réception, suppression et clignotement pour les alertes critiques.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.alarmPanel({ alarms: [{ id: "1", title: "Température haute", severity: "critical", timestamp: Date.now() }] })
```

## Props

A star marks a required prop.

```ts
alarms*: Alarm[]
  onAcknowledge?: (id: string) => void
  onDismiss?: (id: string) => void
  className?: string
```

## Types

```ts
interface Alarm {
  id: string;
  title: string;
  message?: string;
  severity: AlarmSeverity;
  timestamp: number;
  acknowledged?: boolean;
}
type AlarmSeverity = "critical" | "high" | "medium" | "low" | "info";
```

## When to use it

Trier les alarmes par gravité et distinguer l’acquittement du retrait de la liste.

Avoid: Les notifications ordinaires relèvent de bpm.notificationCenter. Retirer une alarme ne prouve pas sa résolution.

## Related

[bpm.machineStatus](https://blueprint-modular.com/composants/machinestatus.md) · [bpm.sensorGrid](https://blueprint-modular.com/composants/sensorgrid.md) · [bpm.anomalyAlert](https://blueprint-modular.com/composants/anomalyalert.md) · [bpm.statusBox](https://blueprint-modular.com/composants/statusbox.md) · [bpm.panel](https://blueprint-modular.com/composants/panel.md)

[Live demo](https://blueprint-modular.com/composants/alarmpanel) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
