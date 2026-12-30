# bpm.title2

Level 2 heading. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Titre niveau 2.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.title2({ children: "Résultats" })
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

Titre de section (niveau 2) sous un title1.

Avoid: Titre de page (bpm.title1) ou emphase dans un paragraphe (bpm.text stylé).

## Related

[bpm.title1](https://blueprint-modular.com/composants/title1.md) · [bpm.title3](https://blueprint-modular.com/composants/title3.md) · [bpm.divider](https://blueprint-modular.com/composants/divider.md)

## Field use

Referenced in 512 generated applications, 462 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/title2) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
