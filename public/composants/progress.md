# bpm.progress

Progress bar. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Barre de progression.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.progress({ value: 74, max: 100, label: "TRS cible 80%", showValue: true })
```

## Props

A star marks a required prop.

```ts
value?: number | TrajectoryPoint[]  — Valeur actuelle, ou trajectoire v(t) [{t, v}] (le dernier point remplit la barre ; la tendance est jugée si context est fourni).
  max?: number
  label?: string
  showValue?: boolean
  className?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : la barre prend la couleur du jugement et une ligne écart/tendance est révélée sous la barre. Additif : sans context, rendu inchangé.
```

## Types

```ts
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

Avancement vers une borne connue : complétion d'une tâche, consommation d'un quota, remplissage d'un objectif.

Avoid: Valeur sans borne ni cible (bpm.metric) ou attente système indéterminée (bpm.spinner, bpm.loadingBar).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.statusTracker](https://blueprint-modular.com/composants/statustracker.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md)

## Field use

Referenced in 84 generated applications, 82 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/progress) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
