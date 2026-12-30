# bpm.title1

Level 1 heading. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Titre niveau 1.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.title1({ children: "Résultats" })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
  size?: string | null  — Taille de police (ex. "1.5rem", "24px"). Surcharge le défaut du niveau.
  bold?: boolean | number | null  — Gras : true = 700, false = 400, ou nombre (ex. 600). Surcharge le défaut du niveau.
  color?: string | null  — Couleur du texte (ex. "var(--bpm-text-primary)", "#333"). Surcharge la couleur par défaut.
  bar?: boolean  — Barre verticale sombre à gauche du titre (comme en-tête de section).
  barColor?: string | null  — Couleur de la barre gauche (hex, rgb ou nom CSS). Ignoré si bar=false.
  inverted?: boolean  — Couleur inversée : fond sombre, texte blanc (style badge / scénario).
  invertedBackground?: string | null  — Couleur de fond quand inverted=true (hex, rgb ou nom CSS). Par défaut : #1d1d1f.
  logoUrl?: string | null  — Optional logo URL (e.g. from localStorage). Shown only when level === 1.
  onLogoClick?: () => void
```

## When to use it

Titre de page (niveau 1) : nomme l'écran, une seule occurrence par page.

Avoid: Titres de sous-sections (bpm.title2/title3) ou valeurs de données.

## Related

[bpm.title2](https://blueprint-modular.com/composants/title2.md) · [bpm.text](https://blueprint-modular.com/composants/text.md)

[Live demo](https://blueprint-modular.com/composants/title1) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
