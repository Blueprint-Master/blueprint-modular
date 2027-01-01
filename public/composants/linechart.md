# bpm.lineChart

Line chart showing a trend over time. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphique en courbes.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/complete.css";

bpm.lineChart({ data: [{ x: 0, y: 10 }, { x: 1, y: 25 }], color: "#3b82f6" })
```

## Props

A star marks a required prop.

```ts
data*: LineChartDatum[]
  width?: number
  height?: number
  color?: string
  className?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : la série (lue comme trajectoire v(t), t = x) est jugée par interpret — repère tracé en pointillé, couleur de ligne selon le verdict, aria-label. Additif : sans context, rendu inchangé.
```

## Types

```ts
interface LineChartDatum {
  x: number | string;
  /** null : mesure manquante, la ligne s'interrompt. */
  y: number | null;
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

Évolution continue d'une mesure dans le temps : tendance, saisonnalité, rupture.

Avoid: Comparaison de catégories sans ordre (bpm.barChart) ou corrélation entre deux mesures (bpm.scatterChart). Règle apps générées : bpm.plotlyChart.

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.dateRangePicker](https://blueprint-modular.com/composants/daterangepicker.md) · [bpm.caption](https://blueprint-modular.com/composants/caption.md) · [bpm.areaChart](https://blueprint-modular.com/composants/areachart.md) · [bpm.barChart](https://blueprint-modular.com/composants/barchart.md) · [bpm.scatterChart](https://blueprint-modular.com/composants/scatterchart.md)

[Live demo](https://blueprint-modular.com/composants/linechart) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
