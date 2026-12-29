"use client";

import React from "react";
import { useBpmLocale } from "./i18n";

const STRINGS = {
  fr: {
    prevPage: "Page précédente",
    nextPage: "Page suivante",
    pageOf: (page: number, total: number) => `Page ${page} sur ${total}`,
    empty: "Aucune page",
    unavailable: "Pagination indisponible",
    itemCount: (n: number) => `${n} élément${n > 1 ? "s" : ""}`,
  },
  en: {
    prevPage: "Previous page",
    nextPage: "Next page",
    pageOf: (page: number, total: number) => `Page ${page} of ${total}`,
    empty: "No pages",
    unavailable: "Pagination unavailable",
    itemCount: (n: number) => `${n} item${n > 1 ? "s" : ""}`,
  },
} as const;

/**
 * @component bpm.pagination
 * @description Contrôle de pagination avec boutons précédent/suivant, indicateur de page et compteur d'éléments.
 * @example
 * bpm.pagination({ page: 1, totalPages: 10, onPageChange: setPage, totalItems: 100, pageSize: 10 })
 *
 * @param {object} props
 * @param {number} props.page - Page courante (1-based). Obligatoire.
 * @param {number} props.totalPages - Nombre total de pages. Obligatoire.
 * @param {function} props.onPageChange - Callback au changement de page. Obligatoire.
 * @param {number} [props.pageSize] - Taille de page pour affichage. Optionnel.
 * @param {number} [props.totalItems] - Nombre total d'éléments. Optionnel.
 * @param {string} [props.label] - Libellé personnalisé. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.table, bpm.crud
 * @parent bpm.table, bpm.dataExplorer, bpm.card
 * @forbidden Liste défilante infinie — utiliser le scroll
 */
export interface PaginationProps {
  /** Page courante (1-based). */
  page: number;
  /** Nombre total de pages. */
  totalPages: number;
  /** Callback au changement de page. Reçoit le numéro de page. */
  onPageChange: (page: number) => void;
  /** Taille de page (optionnel, pour affichage). */
  pageSize?: number;
  /** Nombre total d’éléments (optionnel). */
  totalItems?: number;
  /** Libellé optionnel (ex. "Page 1 sur 5"). */
  label?: string;
  className?: string;
}

/**
 * Pagination réutilisable pour listes et tableaux (page, taille, total).
 */
export function Pagination({
  page,
  totalPages,
  onPageChange,
  pageSize,
  totalItems,
  label,
  className = "",
}: PaginationProps) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  const currentPage = Number.isSafeInteger(page) && Number.isSafeInteger(totalPages) && totalPages > 0
    ? Math.max(1, Math.min(page, totalPages))
    : null;
  const previous = currentPage !== null && currentPage > 1 ? currentPage - 1 : null;
  const next = currentPage !== null && currentPage < totalPages ? currentPage + 1 : null;
  const status = currentPage !== null
    ? t.pageOf(currentPage, totalPages)
    : totalPages === 0 ? t.empty : t.unavailable;
  const showItemCount = pageSize != null && Number.isSafeInteger(pageSize) && pageSize > 0 &&
    totalItems != null && Number.isSafeInteger(totalItems) && totalItems >= 0;

  const rowHeight = 36;
  return (
    <nav
      className={`bpm-pagination ${className}`}
      aria-label="Pagination"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        flexWrap: "wrap",
        minHeight: rowHeight,
      }}
    >
      {label && (
        <span className="text-sm" style={{ color: "var(--bpm-text-secondary)", marginRight: 8, display: "inline-flex", alignItems: "center", minHeight: rowHeight }}>
          {label}
        </span>
      )}
      <button
        type="button"
        onClick={previous === null ? undefined : () => onPageChange(previous)}
        disabled={previous === null}
        aria-label={t.prevPage}
        style={{
          width: rowHeight,
          height: rowHeight,
          padding: 0,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "var(--bpm-radius)",
          border: "1px solid var(--bpm-border)",
          background: "var(--bpm-bg-primary)",
          color: "var(--bpm-text)",
          cursor: previous !== null ? "pointer" : "not-allowed",
          opacity: previous !== null ? 1 : 0.5,
          fontSize: "var(--bpm-font-size-base)",
          lineHeight: 1,
          flexShrink: 0,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden><path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <span
        className="text-sm"
        style={{
          color: "var(--bpm-text-primary)",
          display: "inline-flex",
          alignItems: "center",
          minHeight: rowHeight,
          lineHeight: 1,
        }}
      >
        {status}
      </span>
      <button
        type="button"
        onClick={next === null ? undefined : () => onPageChange(next)}
        disabled={next === null}
        aria-label={t.nextPage}
        style={{
          width: rowHeight,
          height: rowHeight,
          padding: 0,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "var(--bpm-radius)",
          border: "1px solid var(--bpm-border)",
          background: "var(--bpm-bg-primary)",
          color: "var(--bpm-text)",
          cursor: next !== null ? "pointer" : "not-allowed",
          opacity: next !== null ? 1 : 0.5,
          fontSize: "var(--bpm-font-size-base)",
          lineHeight: 1,
          flexShrink: 0,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden><path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      {showItemCount && (
        <span className="text-sm" style={{ color: "var(--bpm-text-secondary)", marginLeft: 8, display: "inline-flex", alignItems: "center", minHeight: rowHeight }}>
          {t.itemCount(totalItems)}
        </span>
      )}
    </nav>
  );
}
