# bpm.rating

Star rating. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Notation par étoiles.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.rating({ value: 3, max: 5, onChange: setRating, size: "medium" })
```

## Props

A star marks a required prop.

```ts
value?: number
  max?: number
  onChange?: (value: number) => void
  disabled?: boolean
  size?: "small" | "medium" | "large"
  history?: TrajectoryPoint[]  — Historique v(t) [{t, v}] de la note — révèle la tendance si context est fourni.
  context?: InterpretContext  — Contexte de jugement { reference, direction } (ex. note cible 4.0) : les étoiles pleines prennent la couleur du verdict et un suffixe écart/tendance role=status est révélé. Additif : sans context, rendu inchangé.
```

## Types

```ts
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

Saisir une appréciation bornée (1-5 étoiles) : satisfaction, qualité perçue.

Avoid: Mesure objective (bpm.numberInput) ; en lecture seule, la moyenne des notes devient un indicateur (bpm.metric en taux).

## Related

[bpm.textarea](https://blueprint-modular.com/composants/textarea.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.slider](https://blueprint-modular.com/composants/slider.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md)

## Field use

Referenced in 3 generated applications, 3 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/rating) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
