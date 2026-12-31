import type { Metadata } from "next";
import { localizedAlternates, localizedUrl } from "@/lib/i18n/paths";
import { getDict } from "@/lib/i18n/server";
import { JsonLd } from "@/components/site/JsonLd";
import { PlanoHome } from "@/components/plano/PlanoHome";
import { StudioHero } from "@/components/site/StudioHero";
import { HomeFaq } from "./home-content";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  return {
    title: { absolute: dict.home.metaTitle },
    description: dict.home.metaDescription,
    alternates: localizedAlternates("/", locale),
    openGraph: {
      type: "website",
      siteName: dict.common.brand,
      url: localizedUrl("/", locale),
      title: dict.home.metaTitle,
      description: dict.home.metaDescription,
      locale: locale === "en" ? "en_US" : "fr_FR",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.home.metaTitle,
      description: dict.home.metaDescription,
    },
  };
}

export default async function HomePage() {
  const { dict } = await getDict();

  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: dict.home.faq.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <JsonLd data={faqPage} />
      <StudioHero />
      <PlanoHome embedded />
      <HomeFaq />
    </>
  );
}
