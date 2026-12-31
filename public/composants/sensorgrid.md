# bpm.sensorGrid

Grid of sensor cards with value, unit and status. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Grille de cartes capteur avec valeur, unité, statut coloré et détail optionnel.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.sensorGrid({ sensors: [{ id: "1", label: "Température", value: 24.5, unit: "°C", status: "ok" }], columns: 3 })
```

## Props

A star marks a required prop.

```ts
sensors*: SensorReading[]
  columns?: number
  className?: string
```

## Types

```ts
interface SensorReading {
  id: string;
  label: string;
  value: string | number;
  unit?: string;
  status: SensorStatus;
  detail?: string;
  /** Historique v(t) [{t, v}] du capteur — révèle la tendance si context est fourni. */
  history?: TrajectoryPoint[];
  context?: InterpretContext;
}
type SensorStatus = "ok" | "warning" | "error" | "offline";
interface TrajectoryPoint {
  t: number | Date;
  v: number;
}
interface InterpretContext {
  /** Repère contre lequel la valeur est jugée (cible, seuil, budget…). */
  reference: number;
  /** Orientation : higher_is_better (CA, uptime) ou lower_is_better (coût, latence). */
  direction: InterpretDirection;
  /** Échantillon facultatif vérifié, sans inférence de seuil. */
  comparisonFrame?: number[];
  /** Inclusive limits supplied by the caller. A sample alone defines no anomaly policy. */
  normalRange?: readonly [number, number];
  /** Adverse distance in the original unit corresponding to maximum severity. */
  severeGap?: number;
  /** Supply both measures together. No automatic unit or period conversion. */
  measures?: {
    observed: MeasureBasis;
    target: MeasureBasis;
  };
  /**
   * Tolérance relative de la zone neutre autour du repère (défaut 0.02 = ±2 %).
   * En dessous de cet écart relatif, le niveau est jugé "neutral".
   */
  neutralBand?: number;
}
type InterpretDirection = "higher_is_better" | "lower_is_better";
interface MeasureBasis {
  unit: string;
  period: string;
  source: string;
  quality: "verified" | "unverified";
}
```

## When to use it

Surveiller simultanément les dernières valeurs et les états de plusieurs capteurs.

Avoid: Pour étudier les variations d’un capteur dans le temps, employer bpm.liveChart.

## Related

[bpm.liveChart](https://blueprint-modular.com/composants/livechart.md) · [bpm.machineStatus](https://blueprint-modular.com/composants/machinestatus.md) · [bpm.alarmPanel](https://blueprint-modular.com/composants/alarmpanel.md) · [bpm.liveGauge](https://blueprint-modular.com/composants/livegauge.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md)

[Live demo](https://blueprint-modular.com/composants/sensorgrid) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
