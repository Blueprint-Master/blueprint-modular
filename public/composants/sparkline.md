# bpm.sparkline

Compact trend sparkline. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Courbe SVG compacte pour afficher une tendance avec couleur selon la direction (up/down/flat).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.sparkline({ values: [10, 15, 12, 18, 22], width: 120, height: 36, trend: "up" })
```

## Props

A star marks a required prop.

```ts
values*: number[]  — Valeurs de la série (t implicite = index). Trajectoire v(t) explicite possible via points [{t, v}].
  width?: number
  height?: number
  trend?: SparklineTrend
  className?: string
  points?: TrajectoryPoint[]  — Trajectoire v(t) explicite [{t, v}] — prioritaire sur values pour le jugement (les v sont aussi tracés).
  context?: InterpretContext  — Contexte de jugement { reference, direction } : la couleur suit la tendance jugée (improving→succès, worsening→erreur) au lieu de la prop trend, et le repère est tracé en pointillé. Additif : sans context, rendu inchangé.
```

## Types

```ts
type SparklineTrend = "up" | "down" | "flat";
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

Comparer la tendance de séries courtes au sein de plusieurs lignes sans multiplier les axes.

Avoid: Pour relever une valeur à une date précise, préférer bpm.lineChart avec une table de valeurs.

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md) · [bpm.liveChart](https://blueprint-modular.com/composants/livechart.md)

## Field use

Referenced in 56 generated applications, 55 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/sparkline) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
