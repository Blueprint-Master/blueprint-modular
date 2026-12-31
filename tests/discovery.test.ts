import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import registry from "@/lib/generated/bpm-components.json";
import { ficheMetadata } from "@/lib/ficheMetadata";
import { CONNECTOR_VERSION } from "@/lib/mcp/meta";
import english from "@/lib/mcp/descriptions-en.json";
import evidence from "@/lib/mcp/usage-evidence.json";
import guidance from "@/lib/semantics/guidance-en.json";
import { englishPath, localizedHref, routePath, TRANSLATED_PATHS } from "@/lib/i18n/paths";
import { MCP_ENDPOINT, SITE_ORIGIN } from "@/lib/site";
import { componentJsonLd } from "@/lib/structuredData";

const root = path.resolve(__dirname, "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const slugs = registry.components.map((c) => c.slug).sort();

/** What a search engine or an agent learns about Modular before it opens a component. */
describe("découverte", () => {
  it("l'identité du site ne dépend pas de l'environnement", () => {
    // On the production host this variable names Blueprint Maker.
    for (const file of ["app/layout.tsx", "app/sitemap.ts", "lib/site.ts"]) expect(read(file)).not.toContain("process.env.NEXT_PUBLIC_APP_URL");
  });

  it("chaque fiche s'annonce à sa propre adresse, avec un titre distinct", () => {
    const titles = new Set<string>();
    for (const slug of slugs) {
      const url = `${SITE_ORIGIN}/composants/${slug}`;
      const meta = ficheMetadata(slug);
      expect(meta.openGraph).toMatchObject({ url });
      expect(meta.alternates).toMatchObject({ canonical: url, types: { "text/markdown": `${url}.md` } });
      titles.add((meta.title as { absolute: string }).absolute);
      expect(JSON.stringify(componentJsonLd(slug))).toContain(url);
    }
    expect(titles.size).toBe(slugs.length);
  });

  it("chaque composant a une description anglaise", () => {
    expect(Object.keys(english).sort()).toEqual(slugs);
  });

  it("l'usage mesuré ne cite que des composants du catalogue", () => {
    for (const [slug, seen] of Object.entries(evidence.components)) {
      expect(slugs).toContain(slug);
      expect(seen.passed).toBeLessThanOrEqual(seen.apps);
      expect(seen.apps).toBeLessThanOrEqual(evidence.apps);
    }
  });

  it("les pages Markdown et l'index sont à jour", () => {
    expect(() => execFileSync("node", ["scripts/generate-component-markdown.mjs", "--check"], { cwd: root, stdio: "pipe" })).not.toThrow();
    const index = read("public/llms.txt");
    for (const slug of slugs) expect(index).toContain(`(${SITE_ORIGIN}/composants/${slug}.md)`);
  });

  it("le plan du site ne propose ni connexion ni page canonisée ailleurs", () => {
    const urls = sitemap().map((entry) => entry.url);
    for (const page of ["login", "register", "dashboard"]) expect(urls).not.toContain(`${SITE_ORIGIN}/${page}`);
  });

  it("robots.txt n'a qu'un groupe, sinon les exclusions tombent pour les robots nommés", () => {
    expect(read("public/robots.txt").match(/^User-agent:/gim)).toHaveLength(1);
  });

  it("les manifestes d'annuaire décrivent le connecteur servi", () => {
    const server = JSON.parse(read("server.json"));
    expect(server.version).toBe(CONNECTOR_VERSION);
    expect(server.remotes).toEqual([{ type: "streamable-http", url: MCP_ENDPOINT }]);
    expect(server.description.length).toBeLessThanOrEqual(100);
    const context7 = JSON.parse(read("context7.json"));
    expect(context7.projectTitle.length).toBeLessThanOrEqual(100);
    expect(context7.description.length).toBeLessThanOrEqual(500);
  });

  it("chaque page traduite a son adresse anglaise, et l'aller-retour est exact", () => {
    const paths = [...TRANSLATED_PATHS, ...slugs.map((slug) => `/composants/${slug}`), "/galerie/abc", "/modules/wiki", "/modules/wiki/documentation"];
    const addresses = paths.map((p) => englishPath(p)!);
    expect(new Set(addresses).size).toBe(paths.length);
    paths.forEach((p, i) => {
      expect(addresses[i]).toMatch(/^\/en(\/|$)/);
      expect(routePath(addresses[i])).toBe(p);
    });
    expect(routePath("/en/components/")).toBe("/composants");
    expect(localizedHref("/composants/table?x=1#api", "en")).toBe("/en/components/table?x=1#api");
    // No English address: files, legal pages, module records.
    for (const p of ["/composants/table.md", "/legal", "/modules/wiki/mon-article"]) expect(localizedHref(p, "en")).toBe(p);
  });

  it("les deux langues se désignent l'une l'autre, dans les pages et dans le plan du site", () => {
    const fr = ficheMetadata("table", "fr").alternates!, en = ficheMetadata("table", "en").alternates!;
    expect(fr.languages).toEqual(en.languages);
    expect([fr.canonical, en.canonical]).toEqual([`${SITE_ORIGIN}/composants/table`, `${SITE_ORIGIN}/en/components/table`]);
    const entries = sitemap(), urls = entries.map((e) => e.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const { alternates } of entries) for (const url of Object.values(alternates?.languages ?? {})) expect(urls).toContain(url);
    expect(urls).toContain(`${SITE_ORIGIN}/en/components/table`);
  });

  it("les titres anglais sont distincts et les conseils ne citent que des composants réels", () => {
    const titles = slugs.map((slug) => (ficheMetadata(slug, "en").title as { absolute: string }).absolute);
    expect(new Set(titles).size).toBe(slugs.length);
    expect(Object.keys(guidance).sort()).toEqual(slugs);
    const names = new Set(registry.components.map((c) => c.name));
    for (const { use, avoid } of Object.values(guidance)) {
      expect(use).toBeTruthy();
      for (const [name] of `${use} ${avoid}`.matchAll(/bpm\.\w+/g)) expect(names).toContain(name);
    }
  });
});
