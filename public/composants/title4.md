# bpm.title4

Level 4 heading. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Titre de niveau 4 implicite, ne pas passer level.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.title4({ children: "Résultats" })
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

Nommer une sous-section de quatrième niveau dans un rapport structuré.

Avoid: Pour un simple libellé visuel, employer bpm.caption. Ne pas sauter un niveau pour réduire la taille du texte.

## Related

[bpm.title3](https://blueprint-modular.com/composants/title3.md) · [bpm.text](https://blueprint-modular.com/composants/text.md) · [bpm.divider](https://blueprint-modular.com/composants/divider.md)

## Field use

Referenced in 1 generated applications, 1 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/title4) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
