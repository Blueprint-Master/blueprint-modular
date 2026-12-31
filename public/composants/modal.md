# bpm.modal

Modal dialog. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Fenêtre modale.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.modal({ isOpen: true, onClose: () => setOpen(false), title: "Confirmation", children: <p>Contenu</p> })
```

## Props

A star marks a required prop.

```ts
isOpen*: boolean  — Contrôle l'affichage. PATTERN OBLIGATOIRE : {isOpen && bpm.modal({ isOpen:true, ... })}
  onClose*: () => void  — Callback de fermeture — obligatoire.
  title?: React.ReactNode
  children*: React.ReactNode  — Contenu du modal.
  size?: ModalSize  — Largeur : small=400px, medium=600px, large=800px.
  showCloseButton?: boolean
```

## Types

```ts
type ModalSize = "small" | "medium" | "large";
```

## When to use it

Tâche focale qui interrompt le flux : création/édition courte, décision requise avant de continuer.

Avoid: Confirmation destructive (bpm.confirmModal), consultation parallèle (bpm.drawer), contenu ancré (bpm.popover).

## Related

[bpm.input](https://blueprint-modular.com/composants/input.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md) · [bpm.selectbox](https://blueprint-modular.com/composants/selectbox.md) · [bpm.confirmModal](https://blueprint-modular.com/composants/confirmmodal.md)

## Field use

Referenced in 5 generated applications, 5 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/modal) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
