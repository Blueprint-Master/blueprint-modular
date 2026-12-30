# bpm.liveChart

Real-time chart with a sliding window and thresholds. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphique temps réel avec fenêtre glissante, seuils en pointillés et rafraîchissement automatique.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.liveChart({ data: [{ timestamp: Date.now(), value: 42 }], bufferDuration: 60, refreshInterval: 1000 })
```

## Props

A star marks a required prop.

```ts
data*: LiveChartDatum[]
  bufferDuration?: number
  thresholds?: { value: number; label?: string }[]
  refreshInterval?: number
  width?: number
  height?: number
  className?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : la fenêtre courante est jugée par interpret (couleur de courbe selon le verdict, repère pointillé, verdict écart/tendance sous le graphique). Additif : sans context, rendu inchangé.
```

## Types

```ts
interface LiveChartDatum {
  timestamp: number;
  value: number;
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

Suivre une mesure horodatée dans une fenêtre glissante et repérer ses franchissements de seuil.

Avoid: Pour une série historique fixe, préférer bpm.lineChart.

## Related

[bpm.liveGauge](https://blueprint-modular.com/composants/livegauge.md) · [bpm.alarmPanel](https://blueprint-modular.com/composants/alarmpanel.md) · [bpm.sensorGrid](https://blueprint-modular.com/composants/sensorgrid.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md) · [bpm.sparkline](https://blueprint-modular.com/composants/sparkline.md)

## Field use

Referenced in 15 generated applications, 15 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/livechart) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
