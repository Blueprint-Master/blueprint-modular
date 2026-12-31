# bpm.chatInterface

Chat interface with messages, input and streaming. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Interface de chat (messages, saisie, streaming).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.chatInterface({ messages: [{ id: "1", role: "user", content: "Bonjour" }], onSend: (msg) => sendMessage(msg) })
```

## Props

A star marks a required prop.

```ts
messages*: ChatMessage[]
  onSend*: (content: string) => void
  isLoading?: boolean  — @deprecated Préférez `typing`.
  typing?: boolean  — Indicateur « en cours de frappe » côté assistant.
  placeholder?: string
  systemContext?: string  — Contexte système affiché en haut si défini.
  title?: string  — Titre dans l’en-tête du panneau.
  disabled?: boolean
  height?: string
  className?: string
```

## Types

```ts
interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  /** ISO ou texte libre, ou Date (affichage localisé court). */
  timestamp?: string | Date;
}
```

## When to use it

Dialogue avec un assistant IA : messages, saisie, streaming (AIFeature uiComponent chatInterface).

Avoid: Question unique sans conversation (bpm.promptInput + bpm.streamingText) ou commentaire entre humains.

## Related

[bpm.promptInput](https://blueprint-modular.com/composants/promptinput.md) · [bpm.streamingText](https://blueprint-modular.com/composants/streamingtext.md) · [bpm.modelSelector](https://blueprint-modular.com/composants/modelselector.md) · [bpm.spinnerDot](https://blueprint-modular.com/composants/spinnerdot.md) · [bpm.assistantPanel](https://blueprint-modular.com/composants/assistantpanel.md) · [bpm.aiQueryBar](https://blueprint-modular.com/composants/aiquerybar.md)

[Live demo](https://blueprint-modular.com/composants/chatinterface) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
