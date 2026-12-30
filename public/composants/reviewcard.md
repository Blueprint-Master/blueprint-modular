# bpm.reviewCard

Active recall flashcard: question first, then the answer. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Présenter la question avant la réponse et proposer un rappel actif.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.reviewCard({question:"Capitale du Japon ?",answer:"Tokyo"})
```

## Props

A star marks a required prop.

```ts
question*: string
  answer*: string
  onReview?: (recalled: boolean) => void
```

## When to use it

Présenter la question avant la réponse et proposer un rappel actif.

Avoid: Pour une liste de réponses consultables, choisir bpm.accordion.

## Related

[bpm.progress](https://blueprint-modular.com/composants/progress.md)

[Live demo](https://blueprint-modular.com/composants/reviewcard) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
