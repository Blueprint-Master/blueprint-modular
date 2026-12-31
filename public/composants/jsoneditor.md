# bpm.jsonEditor

JSON editor with validation and formatting. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Éditeur JSON avec validation et formatage.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.jsonEditor({ value: '{"key": "value"}', onChange: (v, valid) => console.log(v, valid) })
```

## Props

A star marks a required prop.

```ts
value*: string
  onChange*: (value: string, isValid: boolean) => void
  readOnly?: boolean
  height?: string | number
  showValidation?: boolean
  className?: string
```

## When to use it

Éditer une structure JSON avec validation et formatage : configuration, payload, Field json.

Avoid: Lecture seule (bpm.jsonViewer) ou code non-JSON (bpm.codeEditor).

## Related

[bpm.jsonViewer](https://blueprint-modular.com/composants/jsonviewer.md) · [bpm.button](https://blueprint-modular.com/composants/button.md) · [bpm.message](https://blueprint-modular.com/composants/message.md) · [bpm.codeBlock](https://blueprint-modular.com/composants/codeblock.md)

[Live demo](https://blueprint-modular.com/composants/jsoneditor) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
