# bpm.highlightBox

Highlighted card with a side bar and structured content. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Carte avec barre latérale (numéro + label) et contenu structuré (titre, moment, RTB, cible).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.highlightBox({ value: 1, label: "DAILY", title: "Objectif quotidien", rtbPoints: ["Point 1", "Point 2"] })
```

## Props

A star marks a required prop.

```ts
value*: number  — Numéro affiché dans la barre gauche (ex. 1)
  label*: string  — Texte sous le numéro dans la barre (ex. "DAILY")
  title*: string  — Titre principal du contenu
  momentDescription?: string | null  — Description "Moment" (affichée en italique, gris)
  rtbPoints?: string[] | null  — Points RTB (affichés séparés par ·)
  targetPoints?: string | string[] | null  — Points Cible (chaîne ou liste)
  barColor?: string | null  — Couleur de la barre latérale (hex, rgb ou nom CSS). Par défaut : noir (#212121).
  className?: string
```

## When to use it

Mise en avant éditoriale structurée et numérotée (titre, moment, RTB, cible) — argumentaire ou storytelling.

Avoid: Contenu applicatif courant (bpm.card) ou alerte (bpm.panel).

## Related

[bpm.title2](https://blueprint-modular.com/composants/title2.md) · [bpm.text](https://blueprint-modular.com/composants/text.md) · [bpm.metric](https://blueprint-modular.com/composants/metric.md) · [bpm.card](https://blueprint-modular.com/composants/card.md)

## Field use

Referenced in 2 generated applications, 2 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/highlightbox) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
