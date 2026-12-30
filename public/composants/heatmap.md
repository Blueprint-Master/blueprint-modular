# bpm.heatmap

Heatmap grid of numeric values. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Grille de valeurs numériques avec dégradé de couleur, infobulle au survol et clic optionnel sur cellule.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.heatmap({ data: [[1,2],[3,4]], xLabels: ["A","B"], yLabels: ["X","Y"], colorScale: { min: "#fff", max: "#f00" } })
```

## Props

A star marks a required prop.

```ts
data*: number[][]
  xLabels*: string[]
  yLabels*: string[]
  colorScale*: { min: string; max: string }
  valueMin?: number
  valueMax?: number
  showValues?: boolean
  onCellClick?: (row: number, col: number, value: number) => void
  className?: string
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : chaque cellule est jugée par interpret — liseré coloré par verdict (hors zone neutre), data-judgment par cellule, infobulle enrichie. Anomalie uniquement hors des limites explicites normalRange. Additif : sans context, rendu inchangé.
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

Intensité d'une mesure sur deux dimensions catégorielles : repérer concentrations, creux et points chauds dans une matrice.

Avoid: Comparaison sur une seule dimension (bpm.barChart) ou évolution temporelle continue (bpm.lineChart).

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.caption](https://blueprint-modular.com/composants/caption.md) · [bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md)

[Live demo](https://blueprint-modular.com/composants/heatmap) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
