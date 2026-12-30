# bpm.predictiveChart

Forecast chart with history, predictions and confidence interval. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphique de prévision avec données historiques, prédictions et intervalle de confiance.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.predictiveChart({ historical: [{x:1,y:10}], predicted: [{x:2,y:15}], confidenceUpper: [{x:2,y:18}], confidenceLower: [{x:2,y:12}], todayX: 1.5 })
```

## Props

A star marks a required prop.

```ts
historical*: { x: number; y: number }[]
  predicted*: { x: number; y: number }[]
  confidenceUpper?: { x: number; y: number }[]
  confidenceLower?: { x: number; y: number }[]
  todayX?: number
  width?: number
  height?: number
  className?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction } : la trajectoire prédite est jugée par interpret — la prévision (pointillés) prend la couleur du verdict, le repère est tracé, l'aria-label décrit le jugement. Additif : sans context, rendu inchangé.
```

## Types

```ts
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

Distinguer historique observé et prévisions, avec bornes d’incertitude si elles sont disponibles.

Avoid: Pour des observations seules, utiliser bpm.lineChart. Éviter de prolonger une série sans prévision documentée.

## Related

[bpm.lineChart](https://blueprint-modular.com/composants/linechart.md) · [bpm.anomalyAlert](https://blueprint-modular.com/composants/anomalyalert.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.liveChart](https://blueprint-modular.com/composants/livechart.md)

[Live demo](https://blueprint-modular.com/composants/predictivechart) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
