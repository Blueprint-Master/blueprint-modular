# bpm.free

Error boundary zone that isolates its children and limits their width. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Zone nommée qui isole les erreurs de rendu de ses enfants et borne leur largeur.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.free({ name: "Overview", children: bpm.title({ children: "Synthèse" }) })
```

## Props

A star marks a required prop.

```ts
name*: string
  children?: React.ReactNode
```

## When to use it

Isoler un fragment React personnalisé et le repérer par un nom stable pour diagnostiquer son rendu.

Avoid: Préférer un composant du catalogue si son contrat convient. Ne pas employer cette frontière d’erreur pour exécuter du contenu non fiable.

## Related

[bpm.container](https://blueprint-modular.com/composants/container.md) · [bpm.grid](https://blueprint-modular.com/composants/grid.md)

## Field use

Referenced in 454 generated applications, 437 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/free) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
