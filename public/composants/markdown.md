# bpm.markdown

Safe Markdown rendering. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Rendu Markdown sécurisé.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.markdown({ text: "## Procédure\n\n1. Valider le devis\n2. Envoyer au client." })
```

## Props

A star marks a required prop.

```ts
text*: string  — Contenu Markdown. Utilisez `---` sur une ligne pour une ligne horizontale (hr).
  className?: string
```

## When to use it

Restituer un contenu riche rédigé (listes, liens, titres) de source maîtrisée : doc, note, réponse IA formatée.

Avoid: Texte brut court (bpm.text) ou HTML arbitraire (bpm.html).

## Related

[bpm.streamingText](https://blueprint-modular.com/composants/streamingtext.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.codeBlock](https://blueprint-modular.com/composants/codeblock.md)

## Field use

Referenced in 25 generated applications, 25 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/markdown) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
