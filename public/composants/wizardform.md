# bpm.wizardForm

Multi-step wizard form with validation. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Formulaire multi-étapes avec stepper et validation.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.wizardForm({ steps: [{ title: "Profil", content: <>…</> }], onComplete: handleDone })
```

## Props

A star marks a required prop.

```ts
steps*: WizardStep[]
  onComplete*: () => void
  onCancel?: () => void
  submitLabel?: string
  showSummary?: boolean
  className?: string
```

## Types

```ts
interface WizardStep {
  title: string;
  description?: string;
  content: React.ReactNode;
  validate?: () => boolean | string;
}
```

## When to use it

Création/édition guidée en plusieurs étapes validées : formulaire long découpé en séquence logique.

Avoid: Formulaire court d'un seul tenant (bpm.modal + champs) ou suivi d'un processus métier (bpm.statusTracker).

## Related

[bpm.stepper](https://blueprint-modular.com/composants/stepper.md) · [bpm.input](https://blueprint-modular.com/composants/input.md) · [bpm.selectbox](https://blueprint-modular.com/composants/selectbox.md) · [bpm.confirmModal](https://blueprint-modular.com/composants/confirmmodal.md) · [bpm.button](https://blueprint-modular.com/composants/button.md)

## Field use

Referenced in 2 generated applications, 2 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/wizardform) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
