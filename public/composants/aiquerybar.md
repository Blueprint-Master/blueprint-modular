# bpm.aiQueryBar

AI query bar: ask questions about your data, with suggestions. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Barre de requête IA permettant à l'utilisateur de poser des questions sur ses données avec suggestions et historique.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.aiQueryBar({ onQuery: async (q) => await fetchAnswer(q), suggestions: ["Quel est le CA ?"] })
```

## Props

A star marks a required prop.

```ts
onQuery*: (question: string) => Promise<string>
  placeholder?: string
  suggestions?: string[]
  loading?: boolean
  className?: string
```

## When to use it

Recueillir une question en langage naturel sur les données avec des suggestions de départ.

Avoid: Pour suivre plusieurs tours de conversation, utiliser bpm.chatInterface.

## Related

[bpm.dataExplorer](https://blueprint-modular.com/composants/dataexplorer.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.streamingText](https://blueprint-modular.com/composants/streamingtext.md) · [bpm.chatInterface](https://blueprint-modular.com/composants/chatinterface.md) · [bpm.assistantPanel](https://blueprint-modular.com/composants/assistantpanel.md)

[Live demo](https://blueprint-modular.com/composants/aiquerybar) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
