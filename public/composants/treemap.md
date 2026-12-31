# bpm.treemap

Squarified treemap chart. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Visualisation treemap (carte de chaleur hiérarchique) en SVG avec algorithme squarify.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.treemap({ data: [{ name: "A", value: 50 }, { name: "B", value: 30 }], width: 400, height: 300 })
```

## Props

A star marks a required prop.

```ts
data*: TreemapItem[]
  width?: number
  height?: number
  className?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction } : chaque tuile est jugée individuellement par interpret vs le repère (contour coloré par le verdict hors zone neutre, data-judgment par tuile). Pas de verdict agrégé : un total de tuiles hétérogènes n'a pas de jugement unique. Additif : sans context, rendu inchangé.
```

## Types

```ts
interface TreemapItem {
  name: string;
  value: number;
  fill?: string;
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

Repérer les principales contributions à un ensemble par des surfaces proportionnelles.

Avoid: Pour des contributions négatives ou une réconciliation entre deux soldes, utiliser bpm.waterfall.

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.barChart](https://blueprint-modular.com/composants/barchart.md) · [bpm.heatmap](https://blueprint-modular.com/composants/heatmap.md)

[Live demo](https://blueprint-modular.com/composants/treemap) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
