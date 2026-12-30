# bpm.promptInput

AI prompt input with auto-resize and token count. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Champ de saisie pour prompt IA (auto-resize, Cmd+Enter, tokens).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.promptInput({ value: question, onChange: setQuestion, onSubmit: handleSend, placeholder: "Posez votre question...", isLoading: false })
```

## Props

A star marks a required prop.

```ts
value*: string
  onChange*: (value: string) => void
  onSubmit*: (value: string) => void
  placeholder?: string
  isLoading?: boolean
  disabled?: boolean  — Désactive la zone de saisie et l’envoi (ex. chat désactivé).
  maxLength?: number
  showTokenCount?: boolean
  minRows?: number
  maxRows?: number
  localLabels?: boolean  — Libellés pour un aperçu local. Le parent reste responsable des effets des callbacks.
  className?: string
```

## When to use it

Saisir une intention pour l'IA : auto-resize, Cmd+Enter, compteur de tokens — la saisie devient le prompt.

Avoid: Champ de formulaire métier (bpm.input, bpm.textarea) ou recherche dans un référentiel (bpm.autocomplete).

## Related

[bpm.chatInterface](https://blueprint-modular.com/composants/chatinterface.md) · [bpm.streamingText](https://blueprint-modular.com/composants/streamingtext.md) · [bpm.modelSelector](https://blueprint-modular.com/composants/modelselector.md)

[Live demo](https://blueprint-modular.com/composants/promptinput) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
