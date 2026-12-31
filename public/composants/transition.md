# bpm.transition

Animated transition between views. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Conteneur de vues avec transition animée (fade, shimmer, border, grid) pour wizard ou carrousel.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.transition({ activeIndex: 0, variant: "fade", children: [<Vue1 />, <Vue2 />] })
```

## Props

A star marks a required prop.

```ts
activeIndex*: number  — Index de la page / vue active (0-based).
  variant?: TransitionVariant  — Variant de transition : fade (slide), shimmer, border, grid.
  children*: ReactNode[]  — Enfants : tableau de nœuds (une « page » par entrée).
  duration?: number  — Durée de la transition fade (ms). Défaut 380.
  onTransitionEnd?: () => void  — Callback à la fin de la transition.
  className?: string
```

## Types

```ts
type TransitionVariant = "fade" | "shimmer" | "border" | "grid";
```

## When to use it

Animer le passage entre vues successives commandées par un index actif.

Avoid: Pour organiser des sections simultanément visibles, employer bpm.grid.

## Related

[bpm.stepper](https://blueprint-modular.com/composants/stepper.md) · [bpm.tabs](https://blueprint-modular.com/composants/tabs.md)

[Live demo](https://blueprint-modular.com/composants/transition) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
