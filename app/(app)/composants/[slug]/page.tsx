import { ComponentTrial } from "@/components/site/ComponentTrial";
import Link from "@/components/site/LocalLink";
import { notFound } from "next/navigation";
import { categoryLabel } from "@/lib/categories";
import descriptionsEn from "@/lib/mcp/descriptions-en.json";
import { guidanceOf, linkComponents } from "@/components/site/ComponentUsage";
import registry from "@/lib/generated/bpm-components.json";
import { getPrevNext } from "@/lib/docPages";
import { getLlmsPropsBlock } from "@/lib/llmsDoc";
import { getSemantics } from "@/lib/semantics";
import { getDict, getLocale } from "@/lib/i18n/server";
import type { Metadata } from "next";
import { JsonLd } from "@/components/site/JsonLd";
import { componentJsonLd } from "@/lib/structuredData";
import { ficheMetadata } from "@/lib/ficheMetadata";
import { DomainSceneExamples } from "@/components/showcase/domain-scenes";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return ficheMetadata(slug, await getLocale());
}

const ROLES: Record<string, string> = {
  saisie: "input", action: "action", feedback: "feedback", composite: "composite",
  affichage: "display", indicateur: "indicator", conteneur: "container", navigation: "navigation",
};

/** Ligne label → contenu de la couche sémantique. */
function SemanticRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap", overflowWrap: "anywhere" }}>
      <span
        style={{
          flex: "0 0 160px",
          fontSize: 12,
          fontWeight: 600,
          color: "var(--bpm-text-secondary)",
        }}
      >
        {label}
      </span>
      <span style={{ flex: "1 1 270px", minWidth: 0, fontSize: 13, color: "var(--bpm-text-primary)", lineHeight: 1.6 }}>
        {children}
      </span>
    </div>
  );
}

export default async function DocComponentSlugPage({ params }: Props) {
  const { slug } = await params;
  const entry = registry.components.find((c) => c.slug === slug);
  if (!entry) notFound();

  const { dict, locale } = await getDict();
  const { prev, next } = getPrevNext(slug);
  const propsBlock = getLlmsPropsBlock(entry.name);
  const semantics = getSemantics(slug);
  const en = locale === "en";
  const guidance = guidanceOf(slug, locale);

  return (
    <div className="doc-page">
      <JsonLd data={componentJsonLd(slug, locale)!} />
      <div className="doc-page-header">
        <div className="doc-breadcrumb">
          <Link href="/composants">{dict.catalog.breadcrumb}</Link> → {entry.name}
        </div>
        <h1>{entry.name}</h1>
        <p className="doc-description">{en ? (descriptionsEn as Record<string, string>)[slug] ?? entry.description : entry.description}</p>
        <div className="doc-meta">
          <span className="doc-badge doc-badge-category">{categoryLabel(entry.category, locale)}</span>
          {semantics && (
            <>
              <span className="doc-badge doc-badge-category">{en ? ROLES[semantics.semanticRole] ?? semantics.semanticRole : semantics.semanticRole}</span>
              <span className="doc-badge doc-badge-category">Ω {semantics.frame}</span>
            </>
          )}
        </div>
      </div>

      <ComponentTrial key={entry.name} name={entry.name} en={locale === "en"}
        suggested={semantics?.agentGuidance.pairWith ?? []} />
      {semantics && (
        <section style={{ marginTop: 24, maxWidth: 760 }}>
          <h2 className="text-lg font-semibold mb-1" style={{ color: "var(--bpm-text-primary)" }}>
            {dict.componentPage.semanticTitle}
          </h2>
          <p className="text-sm mb-3" style={{ color: "var(--bpm-text-secondary)" }}>
            {dict.componentPage.semanticNote}
          </p>
          <div
            style={{
              border: "1px solid var(--bpm-border)",
              borderRadius: "var(--bpm-radius)",
              padding: 16,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <SemanticRow label={dict.componentPage.semanticRole}>
              {en ? ROLES[semantics.semanticRole] ?? semantics.semanticRole : semantics.semanticRole}
            </SemanticRow>
            <SemanticRow label={dict.componentPage.semanticFrame}>{semantics.frame}</SemanticRow>
            {!en && semantics.indicator && (
              <>
                <SemanticRow label={dict.componentPage.semanticIndicatorType}>
                  {semantics.indicator.indicatorType.join(", ")}
                </SemanticRow>
                <SemanticRow label={dict.componentPage.semanticDirectionality}>
                  {semantics.indicator.directionality}
                </SemanticRow>
                <SemanticRow label={dict.componentPage.semanticTemporality}>
                  {semantics.indicator.temporality}
                </SemanticRow>
              </>
            )}
            <SemanticRow label={dict.componentPage.semanticGuidanceUse}>
              {linkComponents(guidance?.use ?? "")}
            </SemanticRow>
            {semantics.agentGuidance.pairWith.length > 0 && (
              <SemanticRow label={dict.componentPage.semanticGuidancePair}>
                {semantics.agentGuidance.pairWith.map((name,i) => {
                  const peer = registry.components.find(c=>c.name===name);
                  return <span key={name}>{i>0?", ":""}{peer?<Link href={"/composants/"+peer.slug}>{name}</Link>:name}</span>;
                })}
              </SemanticRow>
            )}
            <SemanticRow label={dict.componentPage.semanticGuidanceAvoid}>
              {linkComponents(guidance?.avoid ?? "")}
            </SemanticRow>
            {!en && semantics.indicatorRelations && semantics.indicatorRelations.length > 0 && (
              <SemanticRow label={dict.componentPage.semanticRelations}>
                {semantics.indicatorRelations
                  .map((r) => `${r.type} → ${r.target}${r.note ? ` (${r.note})` : ""}`)
                  .join(" · ")}
              </SemanticRow>
            )}
            {/* Written in French only: left out rather than shown in the wrong language. */}
            {!en && <SemanticRow label={dict.componentPage.semanticContext}>
              {semantics.contextHints.join(" ")}
            </SemanticRow>}
          </div>
        </section>
      )}

      {propsBlock && (
        <section style={{ marginTop: 24, maxWidth: 760 }}>
          <h2 className="text-lg font-semibold mb-1" style={{ color: "var(--bpm-text-primary)" }}>
            {dict.componentPage.apiTitle}
          </h2>
          <p className="text-sm mb-3" style={{ color: "var(--bpm-text-secondary)" }}>
            {dict.componentPage.apiNote}
          </p>
          <pre
            style={{
              background: "var(--bpm-code-bg)",
              border: "1px solid var(--bpm-code-border)",
              borderRadius: "var(--bpm-radius)",
              padding: 16,
              fontSize: 13,
              lineHeight: 1.6,
              overflowX: "auto",
              fontFamily: "var(--site-font-mono)",
              color: "var(--bpm-text-primary)",
            }}
          >
            <code>{propsBlock}</code>
          </pre>
        </section>
      )}

      <DomainSceneExamples slug={slug} />

      <nav className="doc-pagination mt-12">
        {prev ? <Link href={"/composants/" + prev}>← bpm.{prev}</Link> : <span />}
        {next ? <Link href={"/composants/" + next}>bpm.{next} →</Link> : <span />}
      </nav>
    </div>
  );
}
