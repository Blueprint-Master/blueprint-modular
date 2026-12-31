import type { Metadata } from "next";
import { getDict } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  return {
    title: { absolute: locale === "en" ? "Documentation · React and Python components · Blueprint Modular" : "Documentation · composants React et Python · Blueprint Modular" },
    description: dict.docsHub.lead,
    openGraph: { type: "website", siteName: "Blueprint Modular", locale: locale === "en" ? "en_US" : "fr_FR", title: "Documentation · Blueprint Modular", description: dict.docsHub.lead, images: ["/img/og-cover.png"] },
  };
}

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
