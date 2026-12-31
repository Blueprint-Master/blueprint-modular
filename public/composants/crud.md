# bpm.crud

CRUD page: list, form, columns, fields and API endpoint. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Page CRUD (liste, formulaire, colonnes, champs, endpoint).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.crud({ title: "Clients", endpoint: "/api/clients", columns: [{ key: "name", label: "Nom", sortable: true }, { key: "city", label: "Ville" }], fields: [{ key: "name", label: "Nom", type: "text", required: true }, { key: "city", label: "Ville", type: "text" }] })
```

## Props

A star marks a required prop.

```ts
title*: string
  endpoint?: string  — URL REST requise en mode `remote`; ignorée en mode `local`.
  columns*: CrudColumn[]
  fields*: CrudField[]
  domain?: string
  semantic?: string
  idKey?: string  — Champ utilisé comme identifiant pour GET/PUT/DELETE (défaut: "id").
  mode?: "remote" | "local"  — Mode historique distant ou brouillon local sans requête réseau.
  initialData?: Record<string, unknown>[]  — Lignes initiales du brouillon local. Elles ne sont ni sauvegardées ni synchronisées.
  onDataChange?: (rows: Record<string, unknown>[]) => void  — Informe l'appelant après une mutation locale, sans promettre de persistance.
```

## Types

```ts
interface CrudColumn {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "badge" | "boolean";
  sortable?: boolean;
}
interface CrudField {
  key: string;
  label: string;
  type: "text" | "number" | "date" | "select" | "textarea" | "boolean";
  required?: boolean;
  options?: { value: string; label: string }[];
}
```

## When to use it

Gestion complète d'une Entity en un composant : liste, formulaire, colonnes, champs, endpoint (LayoutType crud-table).

Avoid: Écrans sur mesure où la composition fine est requise (bpm.table + bpm.modal + champs) ou exploration analytique (bpm.dataExplorer).

## Related

[bpm.confirmModal](https://blueprint-modular.com/composants/confirmmodal.md) · [bpm.toast](https://blueprint-modular.com/composants/toast.md) · [bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.modal](https://blueprint-modular.com/composants/modal.md)

[Live demo](https://blueprint-modular.com/composants/crud) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
