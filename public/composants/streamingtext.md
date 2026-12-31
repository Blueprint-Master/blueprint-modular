# bpm.streamingText

Streaming text display with optional Markdown. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Affichage de texte en flux (curseur, option Markdown).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.streamingText({ content: partialText, isStreaming: true, renderMarkdown: true })
```

## Props

A star marks a required prop.

```ts
content*: string  — Texte courant (s'allonge au fil du stream).
  isStreaming?: boolean  — Affiche le curseur clignotant quand true.
  renderMarkdown?: boolean  — Passe le contenu dans bpm.markdown (défaut true).
  className?: string
```

## When to use it

Restituer une génération IA au fil de l'eau (curseur, option Markdown) : la progressivité signale que le contenu se construit (AIFeature uiComponent streamingText).

Avoid: Contenu statique connu d'avance (bpm.text, bpm.markdown).

## Related

[bpm.promptInput](https://blueprint-modular.com/composants/promptinput.md) · [bpm.markdown](https://blueprint-modular.com/composants/markdown.md) · [bpm.chatInterface](https://blueprint-modular.com/composants/chatinterface.md)

[Live demo](https://blueprint-modular.com/composants/streamingtext) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
