# bpm.commandPalette

Command palette with fuzzy search and keyboard shortcuts (Cmd+K). Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Palette de commandes modale (fuzzy, clavier, Cmd+K).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.commandPalette({ commands: [{ id: "save", label: "Enregistrer", action: save }], onClose: () => setOpen(false) })
```

## Props

A star marks a required prop.

```ts
commands*: Command[]
  isOpen?: boolean  — Mode contrôlé : si défini, l’ouverture au clavier doit être gérée via `onRequestOpen`.
  onClose*: () => void
  onRequestOpen?: () => void  — Appelé sur Cmd/Ctrl+K lorsque `isOpen` est fourni (mode contrôlé).
  placeholder?: string
  className?: string
```

## Types

```ts
interface Command {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  shortcut?: string;
  category?: string;
  action: () => void;
}
```

## When to use it

Accès clavier universel (Cmd+K) aux commandes et destinations : recherche floue sur tout ce que l'app sait faire.

Avoid: Navigation primaire visible (bpm.topNav) — la palette complète, elle ne remplace pas.

## Related

[bpm.topNav](https://blueprint-modular.com/composants/topnav.md) · [bpm.pageLayout](https://blueprint-modular.com/composants/pagelayout.md) · [bpm.autocomplete](https://blueprint-modular.com/composants/autocomplete.md)

[Live demo](https://blueprint-modular.com/composants/commandpalette) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
