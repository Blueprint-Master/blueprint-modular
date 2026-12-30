import type { Metadata } from "next";
import Link from "@/components/site/LocalLink";
import { localizedAlternates, localizedUrl } from "@/lib/i18n/paths";
import { getDict } from "@/lib/i18n/server";
import { JsonLd } from "@/components/site/JsonLd";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, dict } = await getDict();
  const m = dict.manifestePage;
  return {
    title: { absolute: m.metaTitle },
    description: m.metaDescription,
    alternates: localizedAlternates("/manifeste", locale),
    openGraph: {
      type: "article",
      siteName: dict.common.brand,
      url: localizedUrl("/manifeste", locale),
      title: m.metaTitle,
      description: m.metaDescription,
      locale: locale === "en" ? "en_US" : "fr_FR",
    },
    twitter: {
      card: "summary_large_image",
      title: m.metaTitle,
      description: m.metaDescription,
    },
  };
}

export default async function ManifestePage() {
  const { locale, dict } = await getDict();
  const m = dict.manifestePage;

  const webPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: m.title,
    description: m.metaDescription,
    url: localizedUrl("/manifeste", locale),
    isPartOf: { "@type": "WebSite", name: dict.common.brand, url: "https://blueprint-modular.com/" },
  };

  return (
    <>
      <JsonLd data={webPage} />

      {/* HERO — eyebrow + thèse + accroche */}
      <section className="site-hero">
        <div className="site-container">
          <span className="site-eyebrow">{m.eyebrow}</span>
          <h1>{m.title}</h1>
          <p className="site-lead">{m.lead}</p>
        </div>
      </section>

      {/* CORPS — typographie de lecture (mêmes primitives que les pages légales).
          La gouttière gauche/droite suit le même site-container que la page
          Présentation ; la colonne de lecture reste étroite mais alignée à gauche. */}
      <section className="site-section site-section-bordered">
        <div className="site-container">
          <article className="site-legal">
            {m.intro.map((p, i) => (
              <p className="site-legal-intro" key={i}>
                {p}
              </p>
            ))}

            {m.sections.map((s) => (
              <div className="site-legal-section" key={s.h}>
                <h2>{s.h}</h2>
                <p>{s.p}</p>
              </div>
            ))}

            <p className="site-legal-signature">{m.signature}</p>

            <div className="site-hero-actions">
              <Link href="/docs/getting-started" className="site-cta-primary">
                {m.ctaPrimary}
              </Link>
              <Link href="/composants" className="site-cta-secondary">
                {m.ctaSecondary}
              </Link>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
