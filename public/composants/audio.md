# bpm.audio

Audio player. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Lecteur audio.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.audio({ src: "/audio/notification.mp3", controls: true })
```

## Props

A star marks a required prop.

```ts
src*: string
  controls?: boolean
  loop?: boolean
  className?: string
```

## When to use it

Restituer un contenu audio attaché à une entité (enregistrement, message vocal).

Avoid: Fichier non audio (bpm.filePreview) ou vidéo (bpm.video).

## Related

[bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.filePreview](https://blueprint-modular.com/composants/filepreview.md) · [bpm.video](https://blueprint-modular.com/composants/video.md)

[Live demo](https://blueprint-modular.com/composants/audio) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
