# bpm.worldClock

World clock across several time zones. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Afficher un instant dans plusieurs fuseaux horaires avec le jour local.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.worldClock({instant:1735689600000,cities:[{name:"Paris",zone:"Europe/Paris"}]})
```

## Props

A star marks a required prop.

```ts
instant*: number
  cities*: { name: string; zone: string }[]
```

## When to use it

Afficher un instant dans plusieurs fuseaux horaires avec le jour local.

Avoid: Pour choisir une heure de rendez-vous, utiliser bpm.timeInput.

## Related

[bpm.timeInput](https://blueprint-modular.com/composants/timeinput.md)

[Live demo](https://blueprint-modular.com/composants/worldclock) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
