# bpm.commentThread

Nested comment thread with inline replies. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Fil de commentaires récursif avec réponses inline, dates relatives et profondeur configurable.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.commentThread({ comments: [{ id: "c1", authorId: "2", authorName: "Paul", content: "Devis relu, rien à signaler.", createdAt: 1767268800000 }], onPost: (content, parentId) => addComment(content, parentId), currentUser: { id: "1", name: "Marie" } })
```

## Props

A star marks a required prop.

```ts
comments*: Comment[]
  onPost*: (content: string, parentId?: string) => void | Promise<void>
  currentUser*: { id: string; name: string }
  maxDepth?: number
  localLabels?: boolean  — Libellés pour un aperçu local. Le parent reste responsable des effets des callbacks.
  className?: string
```

## Types

```ts
interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: number;
  replies?: Comment[];
}
```

## When to use it

Organiser les commentaires et réponses rattachés à une même fiche ou décision.

Avoid: Une suite d’événements en lecture seule relève de bpm.timeline.

## Related

[bpm.avatar](https://blueprint-modular.com/composants/avatar.md) · [bpm.approvalFlow](https://blueprint-modular.com/composants/approvalflow.md) · [bpm.activityFeed](https://blueprint-modular.com/composants/activityfeed.md) · [bpm.chatInterface](https://blueprint-modular.com/composants/chatinterface.md)

[Live demo](https://blueprint-modular.com/composants/commentthread) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
