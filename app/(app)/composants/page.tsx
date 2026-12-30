import type { Metadata } from "next";
import registry from "@/lib/generated/bpm-components.json";
import { localizedAlternates } from "@/lib/i18n/paths";
import { getLocale } from "@/lib/i18n/server";
import { ComponentsCatalogue } from "@/components/site/ComponentsCatalogue";

/**
 * Catalogue des composants dans le shell App (sidebar + cloche + bascule FR/EN +
 * barre mobile), mise en page homogène avec /modules et /connecteurs. Les fiches
 * de détail sont co-localisées sous /composants/<slug>. Le canonical self vit ici
 * (page index) — pas dans le layout — pour ne pas l'imposer aux fiches.
 */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const count = registry.components.length;
  const title = locale === "en" ? `${count} React and Python components for data apps · Blueprint Modular` : `${count} composants React et Python pour applications de données · Blueprint Modular`;
  const description = locale === "en"
    ? "Tables, charts, forms, maps, planning and AI components, with live previews, typed props and examples. Search by need or browse by category."
    : "Tableaux, graphiques, formulaires, cartes, planning et IA : aperçus en direct, props typées et exemples. Recherche par besoin ou par famille.";
  const alternates = localizedAlternates("/composants", locale);
  return {
    title: { absolute: title },
    description,
    alternates,
    openGraph: { type: "website", siteName: "Blueprint Modular", locale: locale === "en" ? "en_US" : "fr_FR", title, description, url: alternates.canonical, images: ["/img/og-cover.png"] },
  };
}

export default function ComposantsPage() {
  return <ComponentsCatalogue />;
}
