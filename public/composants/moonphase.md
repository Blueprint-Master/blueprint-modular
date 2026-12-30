# bpm.moonPhase

Moon phase from a given cycle fraction. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Phase lunaire à partir d'une fraction de cycle fournie : nouvelle lune, croissant, quartier, pleine lune, orientation nord/sud et pourcentage éclairé.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.moonPhase({ phase: 0.18, label: "Lune croissante", hemisphere: "north" })
```

## Props

A star marks a required prop.

```ts
phase?: number  — Fraction of the cycle: 0=new, .25=first quarter, .5=full, .75=last quarter.
  hemisphere?: "north" | "south"
  label?: string
  size?: number
  color?: string
  showLabel?: boolean
  className?: string
```

## When to use it

Afficher une phase lunaire fournie sous forme de fraction du cycle et son orientation nord/sud.

Avoid: Ne calcule pas la phase du jour ; cette valeur vient de la source astronomique de l’application.

## Related

[bpm.celestialBody](https://blueprint-modular.com/composants/celestialbody.md) · [bpm.skyMap](https://blueprint-modular.com/composants/skymap.md) · [bpm.solarSystem](https://blueprint-modular.com/composants/solarsystem.md)

[Live demo](https://blueprint-modular.com/composants/moonphase) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
