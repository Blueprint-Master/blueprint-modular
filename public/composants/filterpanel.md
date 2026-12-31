# bpm.filterPanel

Filter panel: select, multiselect, date range, text and toggle. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Panneau de filtres (select, multiselect, daterange, text, toggle).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.filterPanel({ filters: [{ key: "status", label: "Statut", type: "select", options: [{ label: "Actif", value: "active" }, { label: "Archivé", value: "archived" }] }, { key: "client", label: "Client", type: "text" }], values: { status: "active" }, onChange: handleChange, onReset: reset })
```

## Props

A star marks a required prop.

```ts
filters*: FilterConfig[]  — Liste des filtres à afficher.
  values?: Record<string, unknown>  — Valeurs courantes (clé = filter.key).
  onChange*: (key: string, value: unknown) => void  — Callback à chaque changement d'un filtre.
  onReset*: () => void  — Callback réinitialisation.
  orientation?: "horizontal" | "vertical"  — Disposition : horizontal (flex row) ou vertical (colonne 240px).
  collapsible?: boolean  — Afficher un bouton pour replier le panneau (avec badge si filtres actifs).
  defaultCollapsed?: boolean
```

## Types

```ts
interface FilterConfig {
  key: string;
  label: string;
  type: "select" | "multiselect" | "daterange" | "text" | "toggle";
  options?: FilterOption[];
}
interface FilterOption {
  label: string;
  value: string;
}
```

## When to use it

Restreindre une collection selon plusieurs critères typés (select, multiselect, daterange, text, toggle).

Avoid: Critère unique (un bpm.selectbox suffit) ou recherche plein-texte seule (bpm.input).

## Related

[bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.dataExplorer](https://blueprint-modular.com/composants/dataexplorer.md) · [bpm.chip](https://blueprint-modular.com/composants/chip.md) · [bpm.pagination](https://blueprint-modular.com/composants/pagination.md)

## Field use

Referenced in 258 generated applications, 251 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/filterpanel) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
