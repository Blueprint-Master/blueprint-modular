import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/lib/site";
import registry from "@/lib/generated/bpm-components.json";

/** Base canonique des fiches composants (origine apex, cf. SEO du site). */
const CANON_BASE = `${SITE_ORIGIN}/composants`;

export function componentCanonical(slug: string): string {
  return `${CANON_BASE}/${slug}`;
}

/**
 * Métadonnée SEO d'une fiche composant `/composants/<slug>`, dérivée du registre
 * (`lib/generated/bpm-components.json`, source de vérité des noms/descriptions).
 *
 * Utilisée par chaque page serveur de fiche (générée, cf.
 * `scripts/generate-fiche-pages.mjs`) et par la route de repli `[slug]`. Garantit
 * un `<title>` distinct, une `description` et un `canonical` self par fiche —
 * sans `noindex`. La démo interactive vit dans l'îlot client `Fiche.tsx`.
 */
export function ficheMetadata(slug: string): Metadata {
  const entry = registry.components.find((c) => c.slug === slug);
  const canonical = componentCanonical(slug);
  if (!entry) {
    // Slug hors registre (alias) : pas de titre dédié, mais canonical self propre.
    return { alternates: { canonical } };
  }
  // Le titre porte la fonction : « bpm.gantt » seul ne répond à aucune recherche.
  const what = entry.description.split(/[.:(]/)[0].trim();
  const short = what.length > 48 ? `${what.slice(0, 48).replace(/\s+\S*$/, "")}…` : what;
  const title = `${entry.name} · ${short} · Blueprint Modular`;
  const description = `${entry.description.replace(/\.?$/, ".")} Composant React et Python : props, types et exemple.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical, types: { "text/markdown": `${canonical}.md` } },
    openGraph: { type: "article", siteName: "Blueprint Modular", locale: "fr_FR", title, description, url: canonical, images: ["/img/og-cover.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/img/og-cover.png"] },
  };
}
