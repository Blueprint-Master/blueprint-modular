# bpm.diffViewer

Text and code diff viewer, split or unified. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Visualisation de diff texte/code (split ou unified).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.diffViewer({ original: "ancien", modified: "nouveau", mode: "split" })
```

## Props

A star marks a required prop.

```ts
original*: string
  modified*: string
  language?: string
  mode?: "split" | "unified"
  title?: { original?: string; modified?: string }
  className?: string
```

## When to use it

Comparer deux versions d'un texte/code (split ou unified) : relecture d'une proposition IA, audit de modification.

Avoid: Affichage d'une seule version (bpm.codeBlock) ou comparaison de données tabulaires (bpm.table).

## Related

[bpm.codeEditor](https://blueprint-modular.com/composants/codeeditor.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.confirmModal](https://blueprint-modular.com/composants/confirmmodal.md) · [bpm.changelog](https://blueprint-modular.com/composants/changelog.md) · [bpm.codeBlock](https://blueprint-modular.com/composants/codeblock.md)

[Live demo](https://blueprint-modular.com/composants/diffviewer) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
