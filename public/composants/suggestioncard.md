# bpm.suggestionCard

AI suggestion card with confidence level and actions. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Carte de suggestion IA avec titre, description, barre de confiance et boutons d'action.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.suggestionCard({ title: "Suggestion", description: "Détail...", confidence: 85, actions: [{ label: "Appliquer", onClick: apply, variant: "primary" }] })
```

## Props

A star marks a required prop.

```ts
title*: string
  description*: string
  confidence?: number
  icon?: string
  actions*: { label: string; onClick: () => void; variant?: "primary" | "secondary" }[]
  dismissable?: boolean
  onDismiss?: () => void
  className?: string
```

## When to use it

Présenter une proposition avec ses explications et laisser l’utilisateur choisir une action ou la rejeter.

Avoid: Pour un fait avéré sans décision à prendre, employer bpm.message.

## Related

[bpm.diffViewer](https://blueprint-modular.com/composants/diffviewer.md) · [bpm.confirmModal](https://blueprint-modular.com/composants/confirmmodal.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.message](https://blueprint-modular.com/composants/message.md)

[Live demo](https://blueprint-modular.com/composants/suggestioncard) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
