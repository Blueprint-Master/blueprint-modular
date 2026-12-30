import en from "@/lib/mcp/descriptions-en.json";
import registry from "@/lib/generated/bpm-components.json";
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
export function componentJsonLd(slug: string) {
  const entry = registry.components.find((c) => c.slug === slug);
  if (!entry) return null;
  const url = `${SITE_ORIGIN}/composants/${slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": url,
        url,
        headline: entry.name,
        description: entry.description,
        abstract: (en as Record<string, string>)[slug],
        articleSection: entry.category,
        inLanguage: "fr",
        about: { "@id": SOFTWARE_ID },
        encoding: { "@type": "MediaObject", contentUrl: `${url}.md`, encodingFormat: "text/markdown" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Blueprint Modular", item: `${SITE_ORIGIN}/` },
          { "@type": "ListItem", position: 2, name: "Composants", item: `${SITE_ORIGIN}/composants` },
          { "@type": "ListItem", position: 3, name: entry.name, item: url },
        ],
      },
    ],
  };
}
