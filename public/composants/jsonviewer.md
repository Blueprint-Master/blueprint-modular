# bpm.jsonViewer

Collapsible JSON viewer. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Affichage JSON formaté et repliable.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.jsonViewer({ data: { contrat: "Premium", ca: 125000 }, defaultExpandedLevel: 1 })
```

## Props

A star marks a required prop.

```ts
data*: unknown  — Objet ou chaîne JSON à afficher.
  defaultExpandedLevel?: number  — Nombre de niveaux ouverts par défaut (0 = tout replié).
  maxHeight?: number  — Hauteur max en px pour scroll.
  className?: string
```

## When to use it

Inspection en lecture d'une structure de données brute (payload, configuration, réponse d'API).

Avoid: Édition de JSON (bpm.jsonEditor) ou restitution métier mise en forme (bpm.table, bpm.labelValue).

## Related

[bpm.expander](https://blueprint-modular.com/composants/expander.md) · [bpm.codeBlock](https://blueprint-modular.com/composants/codeblock.md) · [bpm.drawer](https://blueprint-modular.com/composants/drawer.md)

[Live demo](https://blueprint-modular.com/composants/jsonviewer) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
