"use client";

import React, { useState, useMemo } from "react";
import Link from "@/components/site/LocalLink";
import { Bell, BookMarked, Bot, Calendar, FileText, LayoutDashboard, Link2, Mail, MessageSquare, Monitor, Package, PenTool, Radio, Settings, Shield, StickyNote, Sun, Table2, Webhook } from "lucide-react";
import { Input, Card, Caption } from "@/components/bpm";
import { CatalogueHero, CatalogueSection } from "@/components/site/CatalogueLayout";
import modules from "@/lib/modules.json";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { fmt, type Dictionary } from "@/lib/i18n";

/** Catégories dans l’ordre d’affichage. À l’intérieur de chaque catégorie, les modules sont triés par label. */
const CATEGORY_ORDER = [
  "Authentification",
  "Contenu & productivité",
  "Données & reporting",
  "Processus & workflow",
  "Intégrations & technique",
  "Métier",
] as const;

/** Clé i18n par catégorie : le libellé affiché bascule FR/EN via dict.modulesCatalog.categories. */
const CATEGORY_I18N_KEY: Record<(typeof CATEGORY_ORDER)[number], keyof Dictionary["modulesCatalog"]["categories"]> = {
  Authentification: "auth",
  "Contenu & productivité": "content",
  "Données & reporting": "data",
  "Processus & workflow": "process",
  "Intégrations & technique": "integrations",
  Métier: "business",
};

type ModuleEntry = {
  id: keyof typeof modules;
  icon: React.ComponentType<{ className?: string }>;
  simulatorAndDoc: boolean;
  /** Si défini, le lien « Simulateur » pointe vers cette URL au lieu de href/simulateur (ex. Wiki → page du module). */
  simulateurHref?: string;
};

const MODULES_BY_CATEGORY: Record<(typeof CATEGORY_ORDER)[number], ModuleEntry[]> = {
  Authentification: [
    { id: "auth", icon: Shield, simulatorAndDoc: true },
  ],
  "Contenu & productivité": [
    { id: "calendrier", icon: Calendar, simulatorAndDoc: true },
    { id: "commentaires", icon: MessageSquare, simulatorAndDoc: true },
    { id: "skeleton", icon: LayoutDashboard, simulatorAndDoc: true },
    { id: "tableau-blanc", icon: StickyNote, simulatorAndDoc: true },
    { id: "templates", icon: FileText, simulatorAndDoc: true },
    { id: "newsletter", icon: Mail, simulatorAndDoc: true, simulateurHref: "/modules/newsletter" },
    { id: "wiki", icon: BookMarked, simulatorAndDoc: true, simulateurHref: "/modules/wiki" },
    { id: "monitor", icon: Monitor, simulatorAndDoc: true, simulateurHref: "/modules/monitor" },
    { id: "keep-screen-on", icon: Sun, simulatorAndDoc: true, simulateurHref: "/modules/keep-screen-on" },
  ],
  "Données & reporting": [
    { id: "asset-manager", icon: Package, simulatorAndDoc: true, simulateurHref: "/modules/asset-manager" },
    { id: "contracts", icon: FileText, simulatorAndDoc: true, simulateurHref: "/modules/contracts" },
    { id: "documents", icon: FileText, simulatorAndDoc: true },
    { id: "export-planifie", icon: Mail, simulatorAndDoc: true },
    { id: "rapports", icon: Table2, simulatorAndDoc: true },
    { id: "referentiels", icon: Table2, simulatorAndDoc: true },
    { id: "tableaux-de-bord", icon: LayoutDashboard, simulatorAndDoc: true },
    { id: "veille", icon: Radio, simulatorAndDoc: true, simulateurHref: "/modules/veille" },
  ],
  "Processus & workflow": [
    { id: "audit-log", icon: PenTool, simulatorAndDoc: true },
    { id: "notification", icon: Bell, simulatorAndDoc: true },
    { id: "notifications-ciblees", icon: Bell, simulatorAndDoc: true },
    { id: "taches", icon: PenTool, simulatorAndDoc: true },
    { id: "workflow", icon: PenTool, simulatorAndDoc: true },
  ],
  "Intégrations & technique": [
    { id: "connecteurs", icon: Link2, simulatorAndDoc: true },
    { id: "ia", icon: Bot, simulatorAndDoc: true },
    { id: "multi-langue", icon: Settings, simulatorAndDoc: true },
    { id: "themes", icon: Settings, simulatorAndDoc: true },
    { id: "webhooks", icon: Webhook, simulatorAndDoc: true },
  ],
  Métier: [
    { id: "catalogue-produits", icon: Package, simulatorAndDoc: true },
    { id: "devis-facturation", icon: FileText, simulatorAndDoc: true },
    { id: "formulaire-dynamique", icon: PenTool, simulatorAndDoc: true },
    { id: "reservation-creneaux", icon: Calendar, simulatorAndDoc: true },
  ],
};

export default function ModulesPage() {
  const { dict, locale } = useI18n();
  const t = dict.modulesCatalog;
  const [searchQuery, setSearchQuery] = useState("");
  const linkStyle = { color: "var(--bpm-accent-cyan)" };

  const keywords = useMemo(
    () =>
      searchQuery
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean),
    [searchQuery]
  );

  const filteredByCategory = useMemo(() => {
    if (keywords.length === 0) {
      return Object.fromEntries(CATEGORY_ORDER.map((cat) => [cat, MODULES_BY_CATEGORY[cat]])) as typeof MODULES_BY_CATEGORY;
    }
    const out: Partial<Record<(typeof CATEGORY_ORDER)[number], typeof MODULES_BY_CATEGORY[(typeof CATEGORY_ORDER)[number]]>> = {};
    for (const category of CATEGORY_ORDER) {
      const items = MODULES_BY_CATEGORY[category] ?? [];
      const filtered = items.filter((mod) => {
        const text = `${modules[mod.id].fr.join(" ")} ${modules[mod.id].en.join(" ")} ${category}`.toLowerCase();
        return keywords.every((kw) => text.includes(kw));
      });
      if (filtered.length) out[category] = filtered;
    }
    return out;
  }, [keywords]);

  const totalModules = Object.values(MODULES_BY_CATEGORY).reduce((n, list) => n + list.length, 0);

  return (
    <>
      <CatalogueHero
        eyebrow={t.eyebrow}
        title={t.title}
        lead={fmt(t.lead, { count: totalModules })}
        meta={fmt(t.meta, { count: totalModules })}
      >
        <Input
          type="search"
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={t.searchPlaceholder}
          aria-label={t.searchAria}
        />
      </CatalogueHero>

      {CATEGORY_ORDER.map((category) => {
        const items = filteredByCategory[category];
        if (!items?.length) return null;
        return (
          <CatalogueSection key={category} title={t.categories[CATEGORY_I18N_KEY[category]]}>
            {items.map((mod) => {
              const Icon = mod.icon;
              const [label, description] = modules[mod.id][locale];
              const href = `/modules/${mod.id}`;
              return (
                <Card
                  key={mod.id}
                  variant="outlined"
                  title={
                    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          flexShrink: 0,
                          background: "var(--bpm-bg-secondary)",
                          color: "var(--bpm-accent-cyan)",
                        }}
                      >
                        <Icon className="w-5 h-5" aria-hidden />
                      </span>
                      <span style={{ color: "var(--bpm-text-primary)" }}>{label}</span>
                    </span>
                  }
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <Caption style={{ lineHeight: 1.6 }}>{description}</Caption>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                      <Link href={`${href}/documentation`} className="hover:underline" style={{ ...linkStyle, fontSize: 13, fontWeight: 600 }}>
                        {t.documentation}
                      </Link>
                      {mod.simulatorAndDoc && (
                        <Link href={mod.simulateurHref ?? `${href}/simulateur`} className="hover:underline" style={{ ...linkStyle, fontSize: 13, fontWeight: 600 }}>
                          {t.simulator}
                        </Link>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </CatalogueSection>
        );
      })}
    </>
  );
}
