# bpm.modelSelector

AI model selector by provider and capability. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Sélecteur de modèle IA (par fournisseur, capacités).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.modelSelector({ models: [{ id: "gpt-4", label: "GPT-4", provider: "OpenAI" }], selected: "gpt-4", onChange: setModel })
```

## Props

A star marks a required prop.

```ts
models*: ModelOption[]
  selected*: string
  onChange*: (modelId: string) => void
  showCapabilities?: boolean
  className?: string
```

## Types

```ts
interface ModelOption {
  id: string;
  label: string;
  provider: string;
  capabilities?: string[];
  contextWindow?: number;
}
```

## When to use it

Choisir le modèle IA (par fournisseur, capacités) qui exécutera la requête.

Avoid: Énumération métier quelconque (bpm.selectbox).

## Related

[bpm.chatInterface](https://blueprint-modular.com/composants/chatinterface.md) · [bpm.promptInput](https://blueprint-modular.com/composants/promptinput.md)

[Live demo](https://blueprint-modular.com/composants/modelselector) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
