# bpm.titleBpm

Heading with a configurable level from 1 to 4. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Titre configurable de niveau 1 à 4.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.titleBpm({ children: "Dashboard Production", level: 1 })
```

## Props

A star marks a required prop.

```ts
children*: React.ReactNode
  level?: 1 | 2 | 3 | 4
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

Définir un titre dont le niveau de 1 à 4 dépend de la structure du contenu.

Avoid: Usage par défaut — préférer bpm.title ou bpm.title1…title4.

## Related

[bpm.text](https://blueprint-modular.com/composants/text.md) · [bpm.divider](https://blueprint-modular.com/composants/divider.md)

[Live demo](https://blueprint-modular.com/composants/titlebpm) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
