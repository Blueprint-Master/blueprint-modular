# bpm.avatar

User avatar. Part of Blueprint Modular (`@blueprint-modular/core`), typed React and Python components for data apps.

*Avatar utilisateur.*

```bash
npm install @blueprint-modular/core
```

## Example

```tsx
import { bpm } from "@blueprint-modular/core";
import "@blueprint-modular/core/dist/style.css";

bpm.avatar({ src: "/photo.jpg", size: "medium", name: "Jean Dupont", variant: "sidebar" })
```

## Props

A star marks a required prop.

```ts
src?: string | null  — URL de l'image de l'avatar.
  alt?: string  — Texte alternatif (accessibilité).
  initials?: string  — Initiales affichées si pas d'image. Ex. "JD".
  size?: AvatarSize  — Taille de l'avatar. Valeurs : 'small' | 'medium' | 'large'. Default: 'medium'.
  className?: string
  variant?: "default" | "sidebar"  — Affiche l'avatar dans un bloc type sidebar : avatar + name + subtitle, optionnellement bouton déconnexion. Valeurs : 'default' | 'sidebar'. Default: 'default'.
  name?: string  — Nom affiché à côté de l'avatar (variant sidebar).
  subtitle?: string  — Sous-titre (ex. email) sous le nom (variant sidebar).
  onLogout?: () => void  — Callback déconnexion (variant sidebar) ; si fourni, affiche un bouton.
  logoutLabel?: string  — Libellé du bouton déconnexion (variant sidebar). Default: 'Se déconnecter'.
  editable?: boolean  — Active le mode édition : overlay crayon au survol, file picker au clic.
  onImageChange?: (file: File) => void  — Callback appelé avec le File sélectionné.
```

## Types

```ts
type AvatarSize = "small" | "medium" | "large";
```

## When to use it

Représenter un acteur (utilisateur, contact) de façon compacte : initiales ou photo.

Avoid: Illustration générique (bpm.image) ou statut d'un acteur (bpm.badge).

## Related

[bpm.activityFeed](https://blueprint-modular.com/composants/activityfeed.md) · [bpm.commentThread](https://blueprint-modular.com/composants/commentthread.md) · [bpm.table](https://blueprint-modular.com/composants/table.md) · [bpm.badge](https://blueprint-modular.com/composants/badge.md)

## Field use

Referenced in 14 generated applications, 14 of which passed an automated browser check (measured 2026-12-30).

[Live demo](https://blueprint-modular.com/composants/avatar) · [All components](https://blueprint-modular.com/llms.txt) · [MCP server](https://blueprint-modular.com/mcp)
