# bpm.offlineIndicator

Offline indicator with pending request count and sync button. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Indicateur de statut hors ligne avec compteur de requêtes en attente et bouton de synchronisation.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.offlineIndicator({ demo: false })
```

## Props

A star marks a required prop.

```ts
demo?: boolean  — Affiche le composant même sans file (pour démo / page composants).
  signal?: "fr" | "en"  — Afficher uniquement l’indication du navigateur dans la langue choisie, sans accéder à la file.
```

## When to use it

Signaler une perte de connectivité ou des opérations locales à synchroniser.

Avoid: Pour un incident du serveur avec réseau disponible, utiliser bpm.message. L’état du navigateur ne prouve pas la disponibilité du service.

## Related

[bpm.toast](https://blueprint-modular.com/composants/toast.md) · [bpm.statusBox](https://blueprint-modular.com/composants/statusbox.md)

[Live demo](https://blueprint-modular.com/composants/offlineindicator) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
