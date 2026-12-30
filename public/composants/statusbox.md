# bpm.statusBox

Status box (success, warning, error, info). Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Boîte de statut (success, warning, error, info).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.statusBox({ label: "Synchronisation CRM", state: "complete", defaultExpanded: false })
```

## Props

A star marks a required prop.

```ts
label*: string
  state?: "running" | "complete" | "error"
  children?: React.ReactNode
  defaultExpanded?: boolean
  compact?: boolean  — Réduit le padding pour contextes denses.
  className?: string
  value?: number | TrajectoryPoint[]  — Valeur mesurée associée au statut (scalaire ou trajectoire v(t) [{t,v}]) — jugée si context est fourni.
  context?: InterpretContext  — Contexte de jugement { reference, direction, comparisonFrame? } : un verdict écart/tendance/anomalie est révélé à droite du libellé et la bordure gauche prend la couleur du jugement. Additif : sans context, rendu inchangé.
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

Statut détaillé d'un objet ou d'un système : l'état (success/warning/error/info) accompagné de son explication.

Avoid: Statut compact en liste (bpm.badge) ou réaction à une action (bpm.message).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.timeline](https://blueprint-modular.com/composants/timeline.md)

## Field use

Referenced in 1 generated applications, 1 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/statusbox) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
