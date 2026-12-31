# bpm.scatterChart

Scatter plot. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphique en nuage de points.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.scatterChart({ data: [{ x: 1, y: 10 }, { x: 2, y: 25 }], color: "#3b82f6", radius: 5 })
```

## Props

A star marks a required prop.

```ts
data*: ScatterChartDatum[]
  width?: number
  height?: number
  color?: string
  radius?: number
  className?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : chaque point est jugé (couleur par écart au repère ; hors normalRange cerclé), repère pointillé tracé, verdict global de la série en aria-label + data-judgment. Additif : sans context, rendu inchangé.
```

## Types

```ts
interface ScatterChartDatum {
  x: number;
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

Relation entre deux mesures : corrélation, dispersion, valeurs atypiques.

Avoid: Évolution d'une seule mesure (bpm.lineChart). Règle apps générées : bpm.plotlyChart.

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.caption](https://blueprint-modular.com/composants/caption.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md) · [bpm.areaChart](https://blueprint-modular.com/composants/areachart.md) · [bpm.plotlyChart](https://blueprint-modular.com/composants/plotlychart.md)

[Live demo](https://blueprint-modular.com/composants/scatterchart) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
