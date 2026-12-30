# bpm.labelValue

Label and value pair. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Paire label / valeur (orientation, taille, copyable).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.labelValue({ label: "Référence", value: "REF-001", copyable: true, valueStyle: "bold" })
```

## Props

A star marks a required prop.

```ts
label*: string
  value*: string | number | React.ReactNode
  orientation?: "horizontal" | "vertical"
  size?: "sm" | "md" | "lg"
  valueStyle?: "default" | "bold" | "accent" | "muted"
  copyable?: boolean
  className?: string
  trajectory?: TrajectoryPoint[]  — Trajectoire v(t) [{t, v}] de la mesure (la valeur affichée reste value) — jugée si context est fourni.
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : la valeur prend la couleur du verdict et un suffixe écart/tendance role=status est révélé. Additif : sans context, rendu inchangé.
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

Énoncer un fait : un champ d'entité et sa valeur (référence, date, montant) sans jugement porté.

Avoid: Mesure qui appelle un jugement — delta, cible, tendance (bpm.metric).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.masterDetail](https://blueprint-modular.com/composants/masterdetail.md) · [bpm.drawer](https://blueprint-modular.com/composants/drawer.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.inlineEdit](https://blueprint-modular.com/composants/inlineedit.md)

## Field use

Referenced in 273 generated applications, 267 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/labelvalue) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
