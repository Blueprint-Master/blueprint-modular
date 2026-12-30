# bpm.codeBlock

Code block with a copy button. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Bloc de code avec Copier.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.codeBlock({ code: "npm install @blueprint-modular/core", language: "bash" })
```

## Props

A star marks a required prop.

```ts
code*: string
  language?: string
  className?: string
```

## When to use it

Montrer du code ou une commande à copier : extrait figé, exemple d'intégration.

Avoid: Code à modifier (bpm.codeEditor) ou données JSON à inspecter (bpm.jsonViewer).

## Related

[bpm.markdown](https://blueprint-modular.com/composants/markdown.md) · [bpm.tabs](https://blueprint-modular.com/composants/tabs.md)

[Live demo](https://blueprint-modular.com/composants/codeblock) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
