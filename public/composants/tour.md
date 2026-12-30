# bpm.tour

Guided product tour that highlights each target. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Visite guidée interactive avec overlay sombre et mise en surbrillance des éléments cibles étape par étape.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.tour({ steps: [{ target: "#btn", title: "Bienvenue", content: "Cliquez ici" }], isActive: true, onClose: () => setActive(false) })
```

## Props

A star marks a required prop.

```ts
steps*: TourStep[]
  isActive*: boolean
  onClose?: () => void
  className?: string
```

## Types

```ts
interface TourStep {
  target: string;
  title: string;
  content: string;
}
```

## When to use it

Guider une première utilisation par des étapes qui désignent les commandes présentes à l’écran.

Avoid: Pour une aide permanente sur un champ, préférer une consigne visible à proximité.

## Related

[bpm.tooltip](https://blueprint-modular.com/composants/tooltip.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.modal](https://blueprint-modular.com/composants/modal.md) · [bpm.stepper](https://blueprint-modular.com/composants/stepper.md)

[Live demo](https://blueprint-modular.com/composants/tour) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
