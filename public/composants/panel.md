# bpm.panel

Information panel (info, success, warning, error). Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Panneau informatif (info, success, warning, error).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.panel({ variant: "warning", title: "TRS sous seuil", children: "Ligne FORM-1 : 68,4%." })
```

## Props

A star marks a required prop.

```ts
variant?: "info" | "success" | "warning" | "error"  — PARENT: page directe | bpm.grid | bpm.tabs (contenu onglet). INTERDIT: bpm.panel imbriqué trop profond (max 2 niveaux). ASSOCIÉ: bpm.title, bpm.metric, bpm.table, bpm.plotlyChart.
  title?: string | null
  icon?: string | null | false
  inverted?: boolean  — Couleur inversée : fond sombre, texte blanc (style zone type Executive Summary).
  children?: React.ReactNode
  className?: string
```

## When to use it

Encart informatif persistant avec sévérité (info, success, warning, error) qui qualifie un contenu de page.

Avoid: Notification transitoire (bpm.toast), réaction à une action (bpm.message), statut d'instance (bpm.statusBox).

## Related

[bpm.text](https://blueprint-modular.com/composants/text.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.card](https://blueprint-modular.com/composants/card.md)

## Field use

Referenced in 68 generated applications, 67 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/panel) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
