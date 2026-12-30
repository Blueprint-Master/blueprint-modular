import type { ReactNode } from "react";
import LocalLink from "@/components/site/LocalLink";
import registry from "@/lib/generated/bpm-components.json";
import type { Locale } from "@/lib/i18n";
import { getSemantics } from "@/lib/semantics";
import english from "@/lib/semantics/guidance-en.json";

const bySlug = new Map(registry.components.map((c) => [c.name, c.slug]));

/** Turns each bpm.x named in a sentence into a link to its page. */
export function linkComponents(text: string): ReactNode[] {
  return text.split(/(bpm\.\w+)/).map((part, i) => {
    const slug = bySlug.get(part);
    return slug ? <LocalLink key={i} href={`/composants/${slug}`}>{part}</LocalLink> : part;
  });
}

export function guidanceOf(slug: string, locale: Locale) {
  const semantics = getSemantics(slug);
  if (!semantics) return null;
  const { use, avoid, pairWith } = semantics.agentGuidance;
  return { use, avoid, pairWith, ...(locale === "en" ? (english as Record<string, { use: string; avoid: string }>)[slug] : {}) };
}

/** When to choose a component and when to choose another: what its demo does not say. */
export function ComponentUsage({ slug, locale }: { slug: string; locale: Locale }) {
  const guidance = guidanceOf(slug, locale);
  if (!guidance) return null;
  const en = locale === "en";
  const rows: [string, string][] = [
    [en ? "When to use" : "Quand l’utiliser", guidance.use],
    [en ? "Choose something else for" : "Préférer autre chose pour", guidance.avoid],
    [en ? "Goes well with" : "S’associe à", guidance.pairWith.join(", ")],
  ];
  return (
    <section className="doc-page component-usage">
      <h2>{en ? "Choosing this component" : "Choisir ce composant"}</h2>
      <dl>
        {rows.filter(([, text]) => text).map(([label, text]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{linkComponents(text)}</dd>
          </div>
        ))}
      </dl>
      <p>
        <a href={`/composants/${slug}.md`}>{en ? "Text version for agents" : "Version texte pour les agents"}</a>
      </p>
    </section>
  );
}
