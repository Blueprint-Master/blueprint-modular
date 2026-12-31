# bpm.message

Info, success, warning or error message. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Bandeau info/success/warning/error.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.message({ type: "success", children: "Devis enregistré et envoyé au client." })
```

## Props

A star marks a required prop.

```ts
type?: MessageType
  children*: React.ReactNode
  className?: string
```

## Types

```ts
type MessageType = "info" | "success" | "warning" | "error";
```

## When to use it

Réaction inline à une action ou un état : bandeau info/success/warning/error dans le flux de la page.

Avoid: Notification éphémère hors flux (bpm.toast) ou encart durable (bpm.panel).

## Related

[bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.wizardForm](https://blueprint-modular.com/composants/wizardform.md)

## Field use

Referenced in 110 generated applications, 106 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/message) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
