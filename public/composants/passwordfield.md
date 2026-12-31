# bpm.passwordField

Password input with temporary reveal. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Saisir un mot de passe avec affichage temporaire et masquage à la sortie du groupe.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.passwordField({label:"Mot de passe",name:"password"})
```

## Props

A star marks a required prop.

```ts
label*: string
  name*: string
  newPassword?: boolean
  disabled?: boolean
  required?: boolean
  onChange?: (text: string) => void
```

## When to use it

Saisir un mot de passe avec affichage temporaire et masquage à la sortie du groupe.

Avoid: Ce champ ne vérifie pas les identifiants. Pour un texte visible, employer bpm.input.

## Related

[bpm.input](https://blueprint-modular.com/composants/input.md)

[Live demo](https://blueprint-modular.com/composants/passwordfield) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
