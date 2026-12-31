# bpm.stepper

Multi-step progress, horizontal or vertical. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Progression multi-étapes (horizontal/vertical, tailles sm/md/lg).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.stepper({ steps: [{ label: "Panier" }, { label: "Livraison" }, { label: "Paiement" }], currentStep: 1 })
```

## Props

A star marks a required prop.

```ts
steps?: StepperStep[]
  currentStep?: number
  direction?: "horizontal" | "vertical"
  onStepClick?: (stepIndex: number) => void
  size?: "sm" | "md" | "lg"
  className?: string
```

## Types

```ts
interface StepperStep {
  id?: string;
  label: string;
  description?: string;
  icon?: string;
  optional?: boolean;
  content?: React.ReactNode;
}
```

## When to use it

Situer l'utilisateur dans un parcours linéaire à étapes (assistant, onboarding) et matérialiser l'étape courante.

Avoid: Suivi du statut métier réel d'une instance (bpm.statusTracker) ou vues non ordonnées (bpm.tabs).

## Related

[bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.statusTracker](https://blueprint-modular.com/composants/statustracker.md)

## Field use

Referenced in 19 generated applications, 16 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/stepper) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
