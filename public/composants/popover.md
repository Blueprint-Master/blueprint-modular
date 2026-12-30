# bpm.popover

Popover opened by click or hover. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Contenu au clic ou au survol (popover).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.popover({ trigger: <button>Info</button>, children: <p>Contenu</p>, placement: "bottom" })
```

## Props

A star marks a required prop.

```ts
trigger*: React.ReactNode
  children*: React.ReactNode
  placement?: "top" | "bottom" | "left" | "right"
  className?: string
```

## When to use it

Contenu contextuel ancré à un déclencheur (détail, mini-formulaire, menu) sans quitter la page.

Avoid: Aide d'un mot (bpm.tooltip), tâche bloquante (bpm.modal), panneau de travail (bpm.drawer).

## Related

[bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md) · [bpm.tooltip](https://blueprint-modular.com/composants/tooltip.md)

[Live demo](https://blueprint-modular.com/composants/popover) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
