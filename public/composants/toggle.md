# bpm.toggle

On/off toggle switch. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Interrupteur on/off pour activer ou désactiver une option (notifications, mode maintenance).*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.toggle({ label: "Notifications email", value: true, onChange: (v) => setNotif(v) })
```

## Props

A star marks a required prop.

```ts
label?: React.ReactNode
  value?: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
```

## When to use it

Basculer immédiatement un état binaire on/off (activer un mode, une option de réglage) avec effet direct, sans étape de validation.

Avoid: Booléen confirmé dans un formulaire à valider (bpm.checkbox) ou choix exclusif entre plusieurs valeurs (bpm.radioGroup).

## Related

[bpm.filterPanel](https://blueprint-modular.com/composants/filterpanel.md) · [bpm.card](https://blueprint-modular.com/composants/card.md) · [bpm.labelValue](https://blueprint-modular.com/composants/labelvalue.md)

[Live demo](https://blueprint-modular.com/composants/toggle) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
