# bpm.anomalyAlert

Anomaly alert comparing an expected value with the actual one. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Alerte d'anomalie : valeur attendue vs réelle (severity info/warning/critical).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.anomalyAlert({ expected: "100 kg", actual: "85 kg", severity: "warning" })
```

## Props

A star marks a required prop.

```ts
title?: string
  expected*: string | number
  actual*: string | number
  severity?: AnomalySeverity  — Niveau de gravité. Avec contexte, le style reste informatif par défaut.
  className?: string
  onDismiss?: () => void
  history?: TrajectoryPoint[]  — Historique v(t) [{t, v}] de la mesure — révèle la tendance dans le verdict si context est fourni.
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : verdict écart/tendance révélé. Additif : sans context, rendu inchangé.
```

## Types

```ts
type AnomalySeverity = "info" | "warning" | "critical";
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

Signaler un écart entre mesure attendue et mesure observée, avec une gravité explicite ou calculée.

Avoid: Une simple information sans repère relève de bpm.message.

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md) · [bpm.alarmPanel](https://blueprint-modular.com/composants/alarmpanel.md) · [bpm.statusBox](https://blueprint-modular.com/composants/statusbox.md) · [bpm.panel](https://blueprint-modular.com/composants/panel.md)

## Field use

Referenced in 49 generated applications, 48 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/anomalyalert) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
