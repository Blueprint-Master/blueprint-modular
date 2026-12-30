# bpm.toast

Toast notification. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Notification éphémère (success, error, info, warning).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.toast({ id: 1, type: "success", message: "Enregistré", title: null, pageName: null, pageIcon: null, onClose: dismiss })
```

## Props

A star marks a required prop.

```ts
message*: string  — Texte principal
  type*: string  — success | error | warning | info
  title*: string | null
  pageName*: string | null
  pageIcon*: string | null  — SVG de confiance uniquement
  id*: number  — Clé React
  onClose*: () => void  — Fermeture
```

## When to use it

Confirmer brièvement l'issue d'une action (succès, erreur) sans interrompre le flux.

Avoid: Information durable (bpm.panel), erreur bloquante (bpm.message inline), flux consultable (bpm.notificationCenter).

## Related

[bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.crud](https://blueprint-modular.com/composants/crud.md) · [bpm.confirmModal](https://blueprint-modular.com/composants/confirmmodal.md)

[Live demo](https://blueprint-modular.com/composants/toast) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
