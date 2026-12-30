import type { MetadataRoute } from "next";

import { SITE_ORIGIN } from "@/lib/site";
import registry from "@/lib/generated/bpm-components.json";
import { localizedAlternates } from "@/lib/i18n/paths";

// Origine canonique unique = apex (cohérent avec les canonical des pages).
const BASE = SITE_ORIGIN;

/** Each translated page is listed at both addresses, and each names the other. */
function bilingual(pages: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  return pages.flatMap((page) => {
    const { languages } = localizedAlternates(page.url.slice(BASE.length), "en");
    if (languages.fr === languages.en) return [page];
    return [page.url, languages.en].map((url) => ({ ...page, url, alternates: { languages } }));
  });
}

export default function sitemap(): MetadataRoute.Sitemap {
  return bilingual([
    { url: `${BASE}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/presentation`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/manifeste`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/built-for-ai`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/galerie`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/composants`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/resources`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/mcp`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/docs`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/docs/getting-started`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE}/modules`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/connecteurs`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${BASE}/modules/ia`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/modules/wiki`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/modules/veille`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/modules/auth`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/modules/contracts`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/modules/documents`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${BASE}/modules/notification`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/sandbox`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE}/legal`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE}/terms`, changeFrequency: "yearly", priority: 0.3 },
    ...registry.components.map(({ slug }) => ({ url: `${BASE}/composants/${slug}` })),
  ]);
}
