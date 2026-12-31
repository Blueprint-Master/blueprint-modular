# bpm.barChart

Bar chart comparing categories. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphique en barres.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.barChart({ data: [{ x: "Jan", y: 100 }, { x: "Fév", y: 150 }], color: "var(--bpm-accent)" })
```

## Props

A star marks a required prop.

```ts
data*: BarChartDatum[]
  width?: number
  height?: number
  color?: string
  className?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction } : chaque barre est jugée individuellement (couleur par écart au repère), le repère est tracé en pointillé et la série entière reçoit un verdict global (aria-label, data-judgment). Additif : sans context, rendu inchangé.
```

## Types

```ts
interface BarChartDatum {
  x: number | string;
  y: number;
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

Comparer une mesure entre catégories discrètes : répartition, classement, volumes par segment.

Avoid: Évolution temporelle continue (bpm.lineChart). Règle apps générées : bpm.plotlyChart.

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md) · [bpm.caption](https://blueprint-modular.com/composants/caption.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md) · [bpm.areaChart](https://blueprint-modular.com/composants/areachart.md) · [bpm.plotlyChart](https://blueprint-modular.com/composants/plotlychart.md)

[Live demo](https://blueprint-modular.com/composants/barchart) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
