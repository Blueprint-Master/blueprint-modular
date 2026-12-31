# bpm.liveGauge

Half-circle gauge with warning and critical thresholds. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Jauge demi-cercle à seuils (warning/critical) avec aiguille.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.liveGauge({ value: 75, min: 0, max: 100, warningAbove: 70, criticalAbove: 90, label: "CPU" })
```

## Props

A star marks a required prop.

```ts
value*: number | TrajectoryPoint[]  — Valeur actuelle, ou trajectoire v(t) [{t, v}] (l'aiguille pointe le dernier point ; tendance jugée si context fourni).
  min?: number
  max?: number
  warningAbove?: number
  criticalAbove?: number
  size?: LiveGaugeSize
  label?: string
  className?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : interpret() colore la valeur et révèle écart au repère + tendance + anomalie sous la jauge. Additif : sans context, rendu inchangé.
```

## Types

```ts
interface TrajectoryPoint {
  t: number | Date;
  v: number;
}
type LiveGaugeSize = "sm" | "md" | "lg";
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

Positionner la dernière mesure sur un cadran gradué avec des seuils hauts.

Avoid: Une tendance demande bpm.liveChart. Pour un seuil bas critique, éviter de le représenter comme un dépassement haut.

## Related

[bpm.liveChart](https://blueprint-modular.com/composants/livechart.md) · [bpm.sensorGrid](https://blueprint-modular.com/composants/sensorgrid.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.progress](https://blueprint-modular.com/composants/progress.md)

## Field use

Referenced in 21 generated applications, 18 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/livegauge) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
