# bpm.funnelChart

Conversion funnel chart with percentages. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Graphique en entonnoir pour visualiser les étapes d'un processus de conversion avec pourcentages.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.funnelChart({ stages: [{ label: "Visiteurs", value: 1000 }, { label: "Leads", value: 200 }], showPercentage: true })
```

## Props

A star marks a required prop.

```ts
stages*: FunnelStage[]
  showPercentage?: boolean
  horizontal?: boolean
  className?: string
```

## Types

```ts
interface FunnelStage {
  label: string;
  value: number;
}
```

## When to use it

Conversion étape par étape d'un tunnel : volume restant et taux de passage entre phases (acquisition, activation, achat).

Avoid: Étapes d'un parcours sans déperdition mesurée (bpm.stepper) ou comparaison catégorielle simple (bpm.barChart).

## Related

[bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.statusTracker](https://blueprint-modular.com/composants/statustracker.md) · [bpm.caption](https://blueprint-modular.com/composants/caption.md) · [bpm.barChart](https://blueprint-modular.com/composants/barchart.md)

[Live demo](https://blueprint-modular.com/composants/funnelchart) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
