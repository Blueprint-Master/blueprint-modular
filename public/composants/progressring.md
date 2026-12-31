# bpm.progressRing

Circular progress ring. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Anneau de progression circulaire SVG avec animation de transition.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.progressRing({ value: 75, max: 100, size: 80, strokeWidth: 8 })
```

## Props

A star marks a required prop.

```ts
value*: number | TrajectoryPoint[]  — Valeur actuelle, ou trajectoire v(t) [{t, v}] (le dernier point remplit l'anneau, la tendance est révélée au centre si context est fourni).
  max?: number
  size?: number
  strokeWidth?: number
  className?: string
  label?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : l'anneau prend la couleur du jugement (favorable/neutre/défavorable) au lieu de l'accent. Additif : sans context, rendu inchangé.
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

Résumer dans un anneau la part accomplie d’un objectif borné.

Avoid: Employer bpm.spinner lorsque l’effort restant est inconnu.

## Related

[bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.progress](https://blueprint-modular.com/composants/progress.md) · [bpm.liveGauge](https://blueprint-modular.com/composants/livegauge.md)

## Field use

Referenced in 28 generated applications, 28 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/progressring) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
