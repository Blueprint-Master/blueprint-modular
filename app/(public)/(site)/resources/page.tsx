import type { Metadata } from "next";
import { localizedAlternates, localizedUrl } from "@/lib/i18n/paths";
import { getDict } from "@/lib/i18n/server";
import { ResourcesContent } from "./resources-content";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  return {
    title: { absolute: dict.resources.metaTitle },
    description: dict.resources.metaDescription,
    alternates: localizedAlternates("/resources", locale),
    openGraph: {
      type: "website",
      siteName: dict.common.brand,
      url: localizedUrl("/resources", locale),
      title: dict.resources.metaTitle,
      description: dict.resources.metaDescription,
      locale: locale === "en" ? "en_US" : "fr_FR",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.resources.metaTitle,
      description: dict.resources.metaDescription,
    },
  };
}

export default function ResourcesPage() {
  return <ResourcesContent />;
}
