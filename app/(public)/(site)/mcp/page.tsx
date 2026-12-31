import type { Metadata } from "next";
import { localizedAlternates, localizedUrl } from "@/lib/i18n/paths";
import { getDict } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n";
import { JsonLd } from "@/components/site/JsonLd";
import { COMPONENT_COUNT } from "../_home/data";
import { McpContent } from "./mcp-content";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  return {
    title: { absolute: dict.mcp.metaTitle },
    description: dict.mcp.metaDescription,
    alternates: localizedAlternates("/mcp", locale),
    openGraph: {
      type: "article",
      siteName: dict.common.brand,
      url: localizedUrl("/mcp", locale),
      title: dict.mcp.metaTitle,
      description: dict.mcp.metaDescription,
      locale: locale === "en" ? "en_US" : "fr_FR",
    },
    twitter: {
      card: "summary_large_image",
      title: dict.mcp.metaTitle,
      description: dict.mcp.metaDescription,
    },
  };
}

export default async function McpPage() {
  const { locale, dict } = await getDict();

  const techArticle = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: dict.mcp.title,
    description: fmt(dict.mcp.metaDescription, { count: COMPONENT_COUNT }),
    url: localizedUrl("/mcp", locale),
    about: "Model Context Protocol",
    keywords: "MCP, Model Context Protocol, Blueprint Modular, connecteur, agents",
    publisher: { "@type": "Organization", name: dict.common.brand },
    mainEntityOfPage: { "@type": "WebPage", "@id": localizedUrl("/mcp", locale) },
  };

  return (
    <>
      <JsonLd data={techArticle} />
      <McpContent />
    </>
  );
}
