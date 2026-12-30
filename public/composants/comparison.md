# bpm.comparison

Multi-criteria comparison table that can highlight the best values. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Tableau de comparaison multi-critères avec mise en évidence optionnelle des meilleures valeurs.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.comparison({ items: [{ prix: 100 }, { prix: 80 }], dimensions: ["prix"], highlightBest: true })
```

## Props

A star marks a required prop.

```ts
items*: Record<string, unknown>[]
  dimensions*: string[]
  labels?: Record<string, string>
  highlightBest?: boolean
  className?: string
  contexts?: Record<string, InterpretContext>  — Contextes de jugement PAR DIMENSION { dim: { reference, direction } } : chaque cellule de la dimension est jugée par interpret — valeur colorée par le verdict, écart au repère en title, data-judgment par cellule. Additif : sans contexts, rendu inchangé.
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

Comparer plusieurs options sur les mêmes critères chiffrés, avec un repère propre à chaque critère.

Avoid: Une liste de faits sans classement relève de bpm.table. Écarter la surbrillance si aucun ordre de préférence n’est défini.

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.radarChart](https://blueprint-modular.com/composants/radarchart.md)

## Field use

Referenced in 19 generated applications, 18 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/comparison) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
