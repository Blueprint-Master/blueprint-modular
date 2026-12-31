import type { Metadata } from "next";
import { SITE_ORIGIN } from "@/lib/site";
import registry from "@/lib/generated/bpm-components.json";
import english from "@/lib/mcp/descriptions-en.json";
import type { Locale } from "@/lib/i18n";
import { localizedAlternates } from "@/lib/i18n/paths";

/** Adresse française d'une fiche ; l'anglaise s'en déduit (`lib/i18n/paths.ts`). */
export function componentCanonical(slug: string): string {
  return `${SITE_ORIGIN}/composants/${slug}`;
}

/** Coupe au mot : au-delà, un moteur tronque lui-même, n'importe où. */
function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max).replace(/[\s,:;(]+\S*$/, "")}…` : text;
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
export function ficheMetadata(slug: string, locale: Locale = "fr"): Metadata {
  const entry = registry.components.find((c) => c.slug === slug);
  const alternates = localizedAlternates(`/composants/${slug}`, locale);
  if (!entry) {
    // Slug hors registre (alias) : pas de titre dédié, mais canonical self propre.
    return { alternates: { canonical: alternates.canonical } };
  }
  // Le titre porte la fonction : « bpm.gantt » seul ne répond à aucune recherche.
  const en = locale === "en";
  const text = en ? (english as Record<string, string>)[slug] ?? entry.description : entry.description;
  const what = text.split(/[.:(]/)[0].trim();
  const short = clip(what, 65 - entry.name.length - " · ".length * 2 - "Blueprint Modular".length);
  const title = `${entry.name} · ${short} · Blueprint Modular`;
  const description = `${clip(text, 105).replace(/[.…]?$/, (end) => end || ".")} ${en ? "React and Python component: props, types and example." : "Composant React et Python : props, types et exemple."}`;
  return {
    title: { absolute: title },
    description,
    alternates: { ...alternates, types: { "text/markdown": `${componentCanonical(slug)}.md` } },
    openGraph: { type: "article", siteName: "Blueprint Modular", locale: en ? "en_US" : "fr_FR", title, description, url: alternates.canonical, images: ["/img/og-cover.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/img/og-cover.png"] },
  };
}
