import { SITE_ORIGIN } from "@/lib/site";
import type { Locale } from "./index";

/**
 * English addresses of the public pages.
 *
 * The site has always been translated, behind a cookie: a search engine or an
 * agent sends none and only ever saw French. Each page listed here answers at
 * its French address and at an English one; the middleware maps one to the
 * other, so there is a single page to maintain.
 */
const EN: Record<string, string> = {
  "/": "/en",
  "/composants": "/en/components",
  "/modules": "/en/modules",
  "/mcp": "/en/mcp",
  "/built-for-ai": "/en/built-for-ai",
  "/presentation": "/en/overview",
  "/manifeste": "/en/manifesto",
  "/galerie": "/en/gallery",
  "/resources": "/en/resources",
  "/docs": "/en/docs",
  "/docs/getting-started": "/en/docs/getting-started",
  "/docs/changelog": "/en/docs/changelog",
};
/** Families whose children follow their parent: /composants/table → /en/components/table. */
const FAMILIES = ["/composants", "/galerie"];

export const TRANSLATED_PATHS = Object.keys(EN);

const FR = new Map(Object.entries(EN).map(([fr, en]) => [en, fr]));

/** A module, its documentation, its simulator. The records a module holds keep one address. */
const MODULE_PAGE = /^\/modules\/[^/]+(\/(documentation|simulateur))?$/;

/** English address of a French path, or undefined when the page is not translated. */
export function englishPath(path: string): string | undefined {
  if (EN[path]) return EN[path];
  if (MODULE_PAGE.test(path)) return `/en${path}`;
  const family = FAMILIES.find((f) => path.startsWith(`${f}/`) && !path.slice(f.length + 1).includes("/") && !path.endsWith(".md"));
  return family && EN[family] + path.slice(family.length);
}

/** French path behind an English address. Any other path is returned as it is. */
export function routePath(path: string): string {
  const clean = path.length > 1 ? path.replace(/\/+$/, "") : path;
  const exact = FR.get(clean);
  if (exact) return exact;
  if (clean.startsWith("/en/modules/") && MODULE_PAGE.test(clean.slice(3))) return clean.slice(3);
  const family = FAMILIES.find((f) => clean.startsWith(`${EN[f]}/`));
  return family ? family + clean.slice(EN[family].length) : clean;
}

/** Same link in the reader's language. Query and hash are kept, other sites untouched. */
export function localizedHref(href: string, locale: Locale): string {
  if (locale !== "en" || !href.startsWith("/")) return href;
  const [, path, rest] = /^([^?#]*)(.*)$/.exec(href)!;
  return (englishPath(path) ?? path) + rest;
}

export function localizedUrl(path: string, locale: Locale): string {
  const target = localizedHref(path, locale);
  // Same writing as the canonical tag Next renders for the home page.
  return target === "/" ? SITE_ORIGIN : SITE_ORIGIN + target;
}

/** Canonical address and language versions, for a page's metadata. */
export function localizedAlternates(path: string, locale: Locale) {
  const en = localizedUrl(path, "en");
  return {
    canonical: localizedUrl(path, locale),
    languages: { fr: localizedUrl(path, "fr"), en, "x-default": en },
  };
}
