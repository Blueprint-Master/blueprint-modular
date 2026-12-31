# bpm.machineStatus

Machine status card with an animated indicator light. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Carte d'état machine avec indicateur LED animé (clignotement en production ou défaut).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.machineStatus({ title: "Machine A", state: "running", detail: "Lot #1234" })
```

## Props

A star marks a required prop.

```ts
title*: string
  state*: MachineStatusState
  detail?: string
  className?: string
  value?: number | TrajectoryPoint[]  — Mesure de production associée (cadence, TRS… ; scalaire ou trajectoire v(t) [{t,v}]) — jugée via interpret si context est fourni.
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : un verdict écart/tendance/anomalie est révélé sous l'état (role=status) et la bordure gauche prend la couleur du jugement. Additif : sans context, rendu inchangé.
```

## Types

```ts
type MachineStatusState = "running" | "idle" | "fault" | "unknown";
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

Lire l’état courant d’un équipement et un détail de fonctionnement.

Avoid: Pour un indicateur numérique sans état de machine, préférer bpm.metric.

## Related

[bpm.alarmPanel](https://blueprint-modular.com/composants/alarmpanel.md) · [bpm.sensorGrid](https://blueprint-modular.com/composants/sensorgrid.md) · [bpm.liveChart](https://blueprint-modular.com/composants/livechart.md) · [bpm.liveGauge](https://blueprint-modular.com/composants/livegauge.md) · [bpm.statusBox](https://blueprint-modular.com/composants/statusbox.md)

[Live demo](https://blueprint-modular.com/composants/machinestatus) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
