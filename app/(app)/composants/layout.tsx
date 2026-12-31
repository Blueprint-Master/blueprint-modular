import type { Metadata } from "next";
import { getLocale } from "@/lib/i18n/server";
import { FicheWorkbench } from "@/components/plano/FicheWorkbench";

/**
 * Vue app du catalogue — référence canonique et indexable des composants. Les
 * fiches sont co-localisées dans ce shell App (/composants/<slug>), évitant
 * l'éjection cross-shell. Le canonical self est défini sur la page index
 * (page.tsx), pas ici, pour ne pas l'imposer aux fiches enfants ; chaque fiche
 * [slug] définit le sien via generateMetadata.
 */
export async function generateMetadata(): Promise<Metadata> {
  return (await getLocale()) === "en"
    ? { title: "Components", description: "Blueprint Modular component catalog: search, categories and live previews." }
    : { title: "Composants", description: "Catalogue des composants Blueprint Modular : recherche, familles et aperçus en direct." };
}

export default function ComposantsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <FicheWorkbench />
    </>
  );
}
