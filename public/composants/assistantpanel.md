# bpm.assistantPanel

AI assistant side panel with preset questions and streamed answers. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Panneau d'assistant IA en drawer latéral avec questions pré-configurées et streaming de réponses.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.assistantPanel({ title: "Assistant Production", demo: true, demoAnswers: { "Question 1": "Réponse 1" } })
```

## Props

A star marks a required prop.

```ts
demoAnswers?: Record<string, string>  — Si fourni, les chips affichent les réponses statiques (démo publique, pas d'appel API).
  title?: string  — Titre du panneau
  demo?: boolean  — Utilise demoAnswers si fourni ; le panneau s'ouvre toujours en volet droit (drawer).
  className?: string
```

## When to use it

Ouvrir un assistant latéral contextuel avec des questions préétablies et une réponse progressive.

Avoid: Pour un dialogue dont l’application pilote tous les échanges, préférer bpm.chatInterface.

## Related

[bpm.suggestionCard](https://blueprint-modular.com/composants/suggestioncard.md) · [bpm.diffViewer](https://blueprint-modular.com/composants/diffviewer.md) · [bpm.chatInterface](https://blueprint-modular.com/composants/chatinterface.md) · [bpm.aiQueryBar](https://blueprint-modular.com/composants/aiquerybar.md) · [bpm.drawer](https://blueprint-modular.com/composants/drawer.md)

[Live demo](https://blueprint-modular.com/composants/assistantpanel) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
