import type { Metadata } from "next";
import { headers } from "next/headers";
import { PATH_HEADER } from "@/lib/i18n/constants";
import { localizedAlternates } from "@/lib/i18n/paths";
import { getLocale } from "@/lib/i18n/server";
import modules from "@/lib/modules.json";
import { SITE_ORIGIN } from "@/lib/site";

/** Module pages are client components: their title comes from the address the middleware passes on. */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const en = locale === "en";
  const path = (await headers()).get(PATH_HEADER) ?? "/modules";
  const [id, view] = path.split("/").slice(2);
  const entry = modules[id as keyof typeof modules];
  if (!entry) {
    return {
      title: { absolute: en ? "Business modules for data apps · Blueprint Modular" : "Modules métier prêts à brancher · Blueprint Modular" },
      description: en
        ? "Ready-to-wire modules: authentication, wiki, AI assistant, documents, contracts, monitoring, workflow and invoicing."
        : "Modules prêts à brancher : authentification, wiki, assistant IA, documents, contrats, veille, workflow et facturation.",
      ...(id ? {} : { alternates: localizedAlternates("/modules", locale) }),
    };
  }
  const [label, description] = entry[locale];
  const suffix = view === "documentation" ? " · Documentation" : view === "simulateur" ? (en ? " · Simulator" : " · Simulateur") : "";
  return {
    title: { absolute: `${label}${suffix} · ${en ? "Blueprint Modular module" : "Module Blueprint Modular"}` },
    description,
    // Records inside a module (an article, a contract) keep their own address.
    ...(!view || suffix ? { alternates: { canonical: `${SITE_ORIGIN}${path}` } } : {}),
  };
}

export default function ModulesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
