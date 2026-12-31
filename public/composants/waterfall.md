# bpm.waterfall

Waterfall chart of cumulative positive and negative changes. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphique en cascade (waterfall chart) montrant l'évolution cumulative de valeurs positives/négatives.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.waterfall({ data: [{ label: "Début", value: 100, type: "start" }, { label: "+Ventes", value: 50 }, { label: "Total", value: 150, type: "total" }] })
```

## Props

A star marks a required prop.

```ts
data*: WaterfallDatum[]
  width?: number
  height?: number
  className?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction } : le cumul FINAL de la cascade est jugé par interpret — verdict écart au repère révélé sous le graphique (role=status), data-judgment. Additif : sans context, rendu inchangé.
```

## Types

```ts
interface WaterfallDatum {
  label: string;
  value: number;
  type?: "start" | "delta" | "total";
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

Réconcilier deux soldes par leurs contributions positives et négatives dans un graphique en cascade.

Avoid: Pour une série de niveaux successifs sans flux explicatifs, employer bpm.lineChart.

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.barChart](https://blueprint-modular.com/composants/barchart.md)

[Live demo](https://blueprint-modular.com/composants/waterfall) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
