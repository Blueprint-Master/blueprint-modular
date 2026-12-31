# bpm.video

Video player. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Lecteur vidéo.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.video({ src: "/videos/demo.mp4", controls: true, width: 640, height: 360 })
```

## Props

A star marks a required prop.

```ts
src*: string
  controls?: boolean
  loop?: boolean
  muted?: boolean
  width?: number
  height?: number
  className?: string
```

## When to use it

Restituer un contenu vidéo (démonstration, captation liée à une entité).

Avoid: Simple image (bpm.image) ou audio seul (bpm.audio).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.filePreview](https://blueprint-modular.com/composants/filepreview.md) · [bpm.image](https://blueprint-modular.com/composants/image.md)

[Live demo](https://blueprint-modular.com/composants/video) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
