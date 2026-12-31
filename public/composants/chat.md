# bpm.chat

Chat connected to a local Ollama model, or a closed demo with given answers. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Chat Ollama local ou démonstration fermée avec réponses fournies.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.chat({ mode: "demo", demoAnswers: { "Statut ?": "Prêt." } })
```

## Props

A star marks a required prop.

```ts
model?: string
  placeholder?: string
  title?: string
  mode?: "ollama" | "demo"
  demoAnswers?: Record<string, string>
```

## When to use it

Essayer une conversation avec un modèle Ollama installé sur le poste qui exécute le navigateur.

Avoid: Pour une messagerie déployée ou un service distant, employer bpm.chatInterface.

## Related

[bpm.modelSelector](https://blueprint-modular.com/composants/modelselector.md)

[Live demo](https://blueprint-modular.com/composants/chat) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
