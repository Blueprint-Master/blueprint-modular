# bpm.changelog

Change log showing before and after values, actor and date. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Journal des modifications affichant avant/après avec acteur, date et regroupement optionnel par jour.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.changelog({ changes: [{ field: "prix", before: 100, after: 120, actor: "Marie", date: "2024-01-15T10:00:00Z" }] })
```

## Props

A star marks a required prop.

```ts
changes*: ChangelogEntry[]
  groupByDate?: boolean
  maxItems?: number
  className?: string
```

## Types

```ts
interface ChangelogEntry {
  field: string;
  fieldLabel?: string;
  before: string | number | boolean | null;
  after: string | number | boolean | null;
  actor: string;
  date: string;
}
```

## When to use it

Retracer les modifications d’un objet en associant ancienne valeur, nouvelle valeur, auteur et date.

Avoid: Pour comparer deux textes ligne par ligne, employer bpm.diffViewer.

## Related

[bpm.diffViewer](https://blueprint-modular.com/composants/diffviewer.md) · [bpm.timeline](https://blueprint-modular.com/composants/timeline.md) · [bpm.avatar](https://blueprint-modular.com/composants/avatar.md) · [bpm.activityFeed](https://blueprint-modular.com/composants/activityfeed.md)

## Field use

Referenced in 1 generated applications, 1 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/changelog) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
