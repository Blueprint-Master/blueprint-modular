# bpm.emailComposer

Email composer with rich text and templates. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Formulaire de composition d'email avec éditeur riche, modèles prédéfinis et envoi.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.emailComposer({ to: "client@exemple.fr", templates: [{ id: "relance", label: "Relance", subject: "Facture en attente", bodyHtml: "<p>Bonjour,</p>" }], onSend: sendEmail, useRichText: true })
```

## Props

A star marks a required prop.

```ts
to?: string
  subject?: string
  body?: string
  templates?: EmailTemplate[]
  useRichText?: boolean
  onSend?: (payload: { to: string; subject: string; bodyHtml: string }) => void
  onCancel?: () => void
  className?: string
```

## Types

```ts
interface EmailTemplate {
  id: string;
  label: string;
  subject: string;
  bodyHtml: string;
}
```

## When to use it

Préparer un courriel avec destinataire, objet, corps et modèle éventuel, puis transmettre le brouillon au service d’envoi.

Avoid: Pour enregistrer uniquement du texte, employer bpm.textarea. Ouvrir le formulaire ne livre aucun message.

## Related

[bpm.richTextEditor](https://blueprint-modular.com/composants/richtexteditor.md) · [bpm.confirmModal](https://blueprint-modular.com/composants/confirmmodal.md)

[Live demo](https://blueprint-modular.com/composants/emailcomposer) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
