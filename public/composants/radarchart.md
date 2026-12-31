# bpm.radarChart

Radar chart comparing values on several axes. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphique radar SVG pour comparer des valeurs sur plusieurs axes.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.radarChart({ axes: ["Vitesse", "Force", "Endurance"], values: [80, 60, 90], max: 100 })
```

## Props

A star marks a required prop.

```ts
axes*: string[]
  values*: number[]
  max?: number
  width?: number
  height?: number
  className?: string
  context?: InterpretContext  — Contexte de repère { reference, direction } : un anneau de repère pointillé est tracé au niveau de reference (même échelle que les axes). Pas de verdict agrégé : un polygone sur N axes hétérogènes n'a pas de couleur de jugement unique — la lecture se fait par axe vs l'anneau. Additif : sans context, rendu inchangé.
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

Comparer un même sujet sur plusieurs axes normés (profil multi-critères) : forces et faiblesses d'un coup d'œil.

Avoid: Comparaison sur un seul axe (bpm.barChart) ou évolution temporelle (bpm.lineChart).

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.comparison](https://blueprint-modular.com/composants/comparison.md) · [bpm.caption](https://blueprint-modular.com/composants/caption.md) · [bpm.plotlyChart](https://blueprint-modular.com/composants/plotlychart.md) · [bpm.lineChart](https://blueprint-modular.com/composants/linechart.md)

[Live demo](https://blueprint-modular.com/composants/radarchart) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
