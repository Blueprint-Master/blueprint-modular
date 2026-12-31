# bpm.errorSummary

Form error summary linking to each invalid field. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Regrouper les erreurs de saisie et rejoindre le champ à corriger.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.errorSummary({issues:[{id:"mail",message:"Adresse requise"}],onFocusField:()=>{}})
```

## Props

A star marks a required prop.

```ts
issues*: { id: string; message: string }[]
  onFocusField*: (id: string) => void
```

## When to use it

Regrouper les erreurs de saisie et rejoindre le champ à corriger.

Avoid: Pour une panne réseau, préférer bpm.message.

## Related

[bpm.input](https://blueprint-modular.com/composants/input.md)

[Live demo](https://blueprint-modular.com/composants/errorsummary) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
