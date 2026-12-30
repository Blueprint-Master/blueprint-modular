# bpm.syncStatus

Synchronization status: local, pending, syncing, synced or error. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Préciser si les données sont locales, en attente, en cours, synchronisées ou en erreur.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.syncStatus({state:"local"})
```

## Props

A star marks a required prop.

```ts
state*: "local" | "queued" | "syncing" | "synced" | "failed"
  onRetry?: () => void
```

## When to use it

Préciser si les données sont locales, en attente, en cours, synchronisées ou en erreur.

Avoid: Ne déduire aucun succès de la connexion seule. Pour l’état du réseau, utiliser bpm.offlineIndicator.

## Related

[bpm.offlineIndicator](https://blueprint-modular.com/composants/offlineindicator.md)

[Live demo](https://blueprint-modular.com/composants/syncstatus) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
