import en from "@/lib/mcp/descriptions-en.json";
import registry from "@/lib/generated/bpm-components.json";
import { categoryLabel } from "@/lib/categories";
import { componentCanonical } from "@/lib/ficheMetadata";
import type { Locale } from "@/lib/i18n";
import { localizedUrl } from "@/lib/i18n/paths";
import { CORE_VERSION } from "@/lib/version";
import { NPM_URL, PYPI_URL, REPOSITORY_URL, SITE_ORIGIN } from "@/lib/site";

const SOFTWARE_ID = `${SITE_ORIGIN}/#software`;

/** One entity for the whole site: pages refer to it by @id instead of describing it again. */
export function softwareJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": ["SoftwareApplication", "SoftwareSourceCode"],
    "@id": SOFTWARE_ID,
    name: "Blueprint Modular",
    alternateName: ["@blueprint-modular/core", "blueprint-modular"],
    description: `${registry.components.length} typed UI components for data apps, in React and Python, with a public MCP server for AI agents.`,
    disambiguatingDescription: "Not affiliated with Palantir Blueprint (@blueprintjs).",
    url: `${SITE_ORIGIN}/`,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Web",
    programmingLanguage: ["TypeScript", "Python"],
    softwareVersion: CORE_VERSION,
    license: "https://www.apache.org/licenses/LICENSE-2.0",
    codeRepository: REPOSITORY_URL,
    sameAs: [REPOSITORY_URL, NPM_URL, PYPI_URL],
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  };
}

/** A component page: what it documents, where it sits, and its text version. */
export function componentJsonLd(slug: string, locale: Locale = "fr") {
  const entry = registry.components.find((c) => c.slug === slug);
  if (!entry) return null;
  const url = localizedUrl(`/composants/${slug}`, locale);
  const english = (en as Record<string, string>)[slug];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": url,
        url,
        headline: entry.name,
        description: locale === "en" ? english : entry.description,
        articleSection: categoryLabel(entry.category, locale),
        inLanguage: locale,
        about: { "@id": SOFTWARE_ID },
        encoding: { "@type": "MediaObject", contentUrl: `${componentCanonical(slug)}.md`, encodingFormat: "text/markdown" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Blueprint Modular", item: localizedUrl("/", locale) },
          { "@type": "ListItem", position: 2, name: locale === "en" ? "Components" : "Composants", item: localizedUrl("/composants", locale) },
          { "@type": "ListItem", position: 3, name: entry.name, item: url },
        ],
      },
    ],
  };
}
