import type { Metadata } from "next";
import { localizedAlternates, localizedUrl } from "@/lib/i18n/paths";
import { getDict } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n";
import { JsonLd } from "@/components/site/JsonLd";
import { COMPONENT_COUNT } from "../_home/data";
import { BuiltForAiContent } from "./built-for-ai-content";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  return {
    title: { absolute: dict.builtForAI.metaTitle },
    description: dict.builtForAI.metaDescription,
    alternates: localizedAlternates("/built-for-ai", locale),
    openGraph: {
      type: "article",
      siteName: dict.common.brand,
      url: localizedUrl("/built-for-ai", locale),
      title: dict.builtForAI.metaTitle,
      description: dict.builtForAI.metaDescription,
      locale: locale === "en" ? "en_US" : "fr_FR",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.builtForAI.metaTitle,
      description: dict.builtForAI.metaDescription,
    },
  };
}

export default async function BuiltForAiPage() {
  const { locale, dict } = await getDict();

  const techArticle = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: dict.builtForAI.title,
    description: fmt(dict.builtForAI.metaDescription, { count: COMPONENT_COUNT }),
    url: localizedUrl("/built-for-ai", locale),
    about: "Model Context Protocol",
    keywords: "MCP, AI agents, suggest_composition, Blueprint Modular, design system",
    publisher: { "@type": "Organization", name: dict.common.brand },
    mainEntityOfPage: { "@type": "WebPage", "@id": localizedUrl("/built-for-ai", locale) },
  };

  return (
    <>
      <JsonLd data={techArticle} />
      <BuiltForAiContent />
    </>
  );
}
