"use client";

import React, { useState } from "react";

/**
 * @component bpm.tabs
 * @description Système d'onglets avec contenu associé, scroll horizontal si débordement. Cycle de vie : seul l'onglet ACTIF est rendu — le content des onglets inactifs est DÉMONTÉ, son état React n'est pas préservé au changement d'onglet. Ne pas y placer d'état de saisie non persisté ; lever l'état dans le composant parent.
 * @example
 * bpm.tabs({ tabs: [{ label: "Aperçu", content: <Overview /> }, { label: "Détails", content: <Details /> }], defaultTab: 0 })
 *
 * @param {object} props
 * @param {TabsItems} [props.tabs=[]] - Onglets (string[] ou { label, content, key? }[]). Optionnel.
 * @param {number} [props.defaultTab=0] - Index de l'onglet actif au montage. Optionnel.
 * @param {function} [props.onChange] - Callback au changement d'onglet (index). Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @parent bpm.panel, bpm.container
 * @associated bpm.table, bpm.plotlyChart, bpm.metric
 * @forbidden bpm.tabs (pas d'imbrication)
 */
export interface TabItem {
  label: string;
  content: React.ReactNode | null;
  key?: string | number;
}

export type TabsItems = (string | TabItem)[];

/**
 * @component bpm.tabs
 * @description Onglets pour organiser le contenu.
 */
export interface TabsProps {
  /** PARENT: bpm.panel | bpm.container | page directe. INTERDIT: bpm.tabs imbriqué dans un autre bpm.tabs. ASSOCIÉ: bpm.table (contenu onglet data), bpm.plotlyChart (contenu onglet graphique), bpm.metric. */
  /** Onglets : tableau de { label, content } ou chaînes (label uniquement). */
  tabs?: TabsItems;
  /** Index de l'onglet actif au montage. Default: 0. */
  defaultTab?: number;
  onChange?: (index: number) => void;
  className?: string;
}

export function Tabs({
  tabs = [],
  defaultTab = 0,
  onChange,
  className = "",
}: TabsProps) {
  const uid = React.useId();
  const [selection, choose] = useState({ base: defaultTab, index: defaultTab });
  const chosen = selection.index;
  if (!Object.is(selection.base, defaultTab))
    choose({ base: defaultTab, index: defaultTab });
  const activeTab =
    Number.isInteger(chosen) && chosen >= 0 && chosen < tabs.length
      ? chosen
      : 0;
  if (!tabs.length) return null;

  const handleTabClick = (index: number) => {
    choose({ base: defaultTab, index });
    onChange?.(index);
  };

  const normalizedTabs: TabItem[] = tabs.map((tab, index) => {
    if (typeof tab === "string") {
      return { label: tab, content: null, key: index };
    }
    return { ...tab, key: tab.key ?? index };
  });

  return (
    <div className={`bpm-tabs-container w-full ${className}`}>
      <div
        className="bpm-tabs-header flex items-stretch gap-0 overflow-x-auto overflow-y-hidden"
        style={{ borderBottom: "1px solid var(--bpm-border)" }}
        role="tablist"
      >
        {normalizedTabs.map((tab, index) => (
          <button
            key={tab.key ?? index}
            type="button"
            role="tab"
            id={uid + "-t" + index}
            aria-controls={uid + "-p" + index}
            tabIndex={activeTab === index ? 0 : -1}
            onKeyDown={(e) => {
              const n = tabs.length;
              const next =
                e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? n - 1
                    : e.key === "ArrowRight"
                      ? (index + 1) % n
                      : e.key === "ArrowLeft"
                        ? (index + n - 1) % n
                        : -1;
              if (next < 0) return;
              e.preventDefault();
              handleTabClick(next);
              e.currentTarget.ownerDocument
                .getElementById(uid + "-t" + next)
                ?.focus();
            }}
            aria-selected={activeTab === index}
            className={`bpm-tab-button inline-flex items-center py-3 px-2 text-sm whitespace-nowrap flex-shrink-0 transition-colors ${
              activeTab === index ? "bpm-tab-active font-medium" : ""
            }`}
            style={{
              background: "transparent",
              color:
                activeTab === index
                  ? "var(--bpm-accent)"
                  : "var(--bpm-text-primary)",
              /* SOULIGNEMENT DE L'ONGLET ACTIF — le repère STRUCTUREL.
               *
               * L'onglet actif n'était marqué que par la couleur d'accent et une
               * graisse. Mesuré sur la critique vision de la production (14 j) :
               * « l'onglet actif n'est pas visuellement distingué des autres »
               * revient **11 fois**, sous trois formulations, et c'est la
               * famille de défaut la plus fréquente de l'écran Paramètres —
               * lequel est émis déterministiquement dans toute app non-note.
               *
               * La couleur seule ne suffit pas : sur une charte où l'accent est
               * proche de l'encre, l'écart est imperceptible, et il l'est aussi
               * pour un daltonien. Toutes les références de la typologie
               * (Material, GitHub, VS Code, onglets de navigateur) marquent
               * l'actif par un TRAIT, pas par une teinte.
               *
               * Le trait suit `--bpm-accent`, donc la charte : il ne peut pas
               * jurer. Les onglets inactifs portent le même trait TRANSPARENT —
               * sans lui, les libellés sauteraient de 2 px au changement
               * d'onglet. Et `marginBottom: -1px` le fait chevaucher le filet du
               * conteneur au lieu de s'empiler dessous. */
              borderBottom:
                activeTab === index
                  ? "2px solid var(--bpm-accent)"
                  : "2px solid transparent",
              marginBottom: "-1px",
            }}
            onClick={() => handleTabClick(index)}
            data-label={tab.label}
          >
            <span className="bpm-tab-button-text">{tab.label}</span>
          </button>
        ))}
        <div className="flex-1 min-w-px" aria-hidden />
      </div>
      {normalizedTabs.map((tab, index) => (
        <div
          key={tab.key ?? index}
          role="tabpanel"
          hidden={index !== activeTab}
          id={uid + "-p" + index}
          aria-labelledby={uid + "-t" + index}
          tabIndex={0}
          className="bpm-tabs-content py-4 w-full overflow-x-hidden"
        >
          {activeTab === index ? tab.content : null}
        </div>
      ))}
    </div>
  );
}
