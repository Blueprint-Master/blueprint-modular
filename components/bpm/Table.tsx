"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import "./Table.css";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useBPMContext } from "@/lib/ai/context";
import type { MetricValueLocale } from "./Metric";
import { interpret, judgmentColor, type InterpretContext } from "./interpret";
import { useBpmLocale } from "./i18n";

const STRINGS = {
  fr: { emptyMessage: "Aucune donnée disponible", filter: "Filtrer", prefix: "Filtrer : ", unsupported: "Filtre indisponible pour ces valeurs", apply: "Appliquer", clear: "Effacer", blank: "(Vide)", displayed: "Lignes affichées" },
  en: { emptyMessage: "No data available", filter: "Filter", prefix: "Filter: ", unsupported: "Filtering unavailable for these values", apply: "Apply", clear: "Clear", blank: "(Empty)", displayed: "Rows shown" },
} as const;

/**
 * @component bpm.table
 * @description Tableau de données triable avec colonnes personnalisables, formatage numérique et scroll horizontal.
 * @example
 * bpm.table({ columns: [{ key: "nom", label: "Nom" }, { key: "montant", label: "Montant", align: "right" }], data: rows, striped: true, hover: true })
 *
 * @param {object} props
 * @param {TableColumn[]} props.columns - Définition des colonnes (key, label, align?, render?, decimals?). Obligatoire.
 * @param {Record<string, unknown>[]} props.data - Tableau de données. Obligatoire.
 * @param {boolean} [props.striped=true] - Lignes alternées. Optionnel.
 * @param {boolean} [props.hover=true] - Surbrillance au survol. Optionnel.
 * @param {function} [props.onRowClick] - Callback au clic sur une ligne. Optionnel.
 * @param {string} [props.defaultSortColumn] - Colonne triée par défaut. Optionnel.
 * @param {"asc"|"desc"} [props.defaultSortDirection="asc"] - Direction de tri par défaut. Optionnel.
 * @param {string} [props.name] - Nom pour référence IA. Optionnel.
 * @param {string} [props.keyColumn] - Colonne d'ID unique. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {string} [props.valueLocale="fr-FR"] - Locale pour formatage. Optionnel.
 * @param {number} [props.valueDecimals=0] - Décimales par défaut. Optionnel.
 * @param {boolean} [props.valueGrouping=true] - Séparateur de milliers. Optionnel.
 * @param {number} [props.minWidth] - Largeur minimale en pixels. Optionnel.
 * @param {boolean} [props.trackContext=false] - Expose au contexte IA. Optionnel.
 * @param {string} [props.emptyMessage="Aucune donnée disponible"] - Message si vide. Optionnel.
 *
 * @props
 * - columns (TableColumn[], obligatoire) — Colonnes (key, label, align?, render?, decimals?).
 * - data (Record<string,unknown>[], obligatoire) — Lignes ; jamais de JSX dans data[] (utiliser render).
 * - striped / hover (boolean, optionnel) — Lignes alternées / surbrillance au survol.
 * - onRowClick (function, optionnel) — Callback (row) au clic sur une ligne.
 * - defaultSortColumn / defaultSortDirection (optionnel) — Tri initial.
 * - name / keyColumn (string, optionnel) — Identifiant IA du tableau / colonne-clé React.
 * - valueLocale / valueDecimals / valueGrouping (optionnel) — Formatage numérique des cellules.
 * - minWidth (number, optionnel) — Largeur minimale en px (déclenche le scroll horizontal).
 * - trackContext (boolean, optionnel) — Expose le tableau au contexte IA.
 * - emptyMessage (string, optionnel) — Message affiché quand data est vide.
 * - className (string, optionnel) — Classes CSS additionnelles.
 * @parent bpm.panel, bpm.container
 * @associated bpm.pagination, bpm.input, bpm.badge, bpm.button
 * @forbidden bpm.card (overflow caché)
 */
export interface TableColumn {
  key: string;
  label: React.ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
  /** Renderer personnalisé (valeur + ligne). Seule prop supportée — pas renderCell. */
  render?: (value: unknown, row: Record<string, unknown>) => React.ReactNode;
  /** Décimales pour cette colonne (surcharge valueDecimals du tableau). */
  decimals?: number;
  /** Si true, l'en-tête de colonne ne passe pas à la ligne (whitespace-nowrap). */
  noWrap?: boolean;
  /** Filtre facultatif sur les valeurs distinctes de cette colonne. */
  filterable?: boolean;
  /**
   * Agrégat affiché en PIED de tableau pour cette colonne.
   *
   * Calculé sur les lignes REÇUES (`data`) — c'est-à-dire ce qui est à l'écran.
   * Un total sur des lignes non affichées mentirait : filtrer une liste et voir
   * un total inchangé est le défaut classique de cette fonctionnalité. Le tri
   * ne change rien (même ensemble), la pagination si — l'appelant paginant
   * lui-même, il passe la page courante et le total suit.
   *
   * `sum` et `avg` ignorent les valeurs non numériques ; `count` compte les
   * lignes dont la valeur est renseignée. Une colonne sans aucune valeur
   * numérique ne rend RIEN plutôt que « 0 » — un zéro fabriqué est une valeur
   * qui ment.
   *
   * Additif : absent partout = aucun pied émis, rendu inchangé à l'octet.
   */
  total?: "sum" | "avg" | "count";
  /** Contexte de jugement de la colonne { reference, direction, comparisonFrame? } : chaque cellule numérique est jugée par interpret — valeur colorée par le verdict, écart en title, data-judgment. Ignoré si render est fourni. Additif : sans context, rendu inchangé. */
  context?: InterpretContext;
}

/**
 * @component bpm.table
 * @description Tableau triable avec colonnes configurables.
 */
export interface TableProps {
  /** PARENT: bpm.panel | bpm.container | page directe. INTERDIT: bpm.card comme parent direct — overflow caché. ASSOCIÉ: bpm.pagination, bpm.input (recherche), bpm.badge (statut colonne), bpm.button (actions). */
  /** Définition des colonnes. Dans le core React, filterable: true propose leurs valeurs distinctes. */
  columns: TableColumn[];
  /** Tableau de données — obligatoire. INTERDIT : JSX dans data[], utiliser render dans TableColumn. */
  data: Record<string, unknown>[];
  striped?: boolean;
  hover?: boolean;
  /** Callback au clic sur une ligne. */
  onRowClick?: (row: Record<string, unknown>) => void;
  defaultSortColumn?: string | null;
  defaultSortDirection?: "asc" | "desc";
  name?: string | null;
  keyColumn?: string | null;
  className?: string;
  /** Locale pour formater les nombres (ex. "fr-FR", "en-US"). */
  valueLocale?: MetricValueLocale;
  /** Nombre de décimales par défaut pour les cellules numériques. */
  valueDecimals?: number;
  /** Séparateur de milliers (true = 1 000,50). */
  valueGrouping?: boolean;
  /** Largeur minimale du tableau en px (déclenche le scroll horizontal dans le wrapper si conteneur plus étroit). Non défini = pas de min-width. */
  minWidth?: number;
  /** Si true, expose ce tableau au contexte IA. */
  trackContext?: boolean;
  /** Message affiché quand data est vide. Default: "Aucune donnée disponible". */
  emptyMessage?: string;
  /** État chargement : affiche des lignes squelettes (aria-busy). Additif : défaut false. */
  loading?: boolean;
  /** État erreur : affiche le message en ligne role=alert (prioritaire sur loading/empty). Additif : défaut null. */
  error?: string | null;
  /** Densité d'affichage : "normal" (défaut, rendu historique) ou "compact" (padding réduit). */
  density?: "normal" | "compact";
  /** Libellé de la première cellule du pied de totaux. Défaut : "Total". */
  totalsLabel?: string;
  /** Controlled mode: data already contains the rows to display (e.g. a server page). */
  filters?: Record<string, string[]>;
  /** Applying a filter replaces the previous column selection. An empty array matches no values. */
  onFiltersChange?: (filters: Record<string, string[]>) => void;
}

/** Only interpret grouped text as a number when the column declares numeric semantics.
 * Enforce consistent three-digit groups so identifiers and malformed inputs stay text. */
function groupedAmount(value: unknown, column?: TableColumn): unknown {
  if (typeof value !== "string" || !column) return value;
  if (column.decimals == null && !column.context && column.total !== "sum" && column.total !== "avg") return value;
  const text = value.trim();
  if (!/^-?[1-9]\d{0,2}([ \u00a0\u202f])\d{3}(?:\1\d{3})*(?:,\d+)?$/.test(text)) return value;
  const amount = Number(text.replace(/[ \u00a0\u202f]/g, "").replace(",", "."));
  return Number.isFinite(amount) ? amount : value;
}

function getSortValue(val: unknown): string | number {
  if (val == null) return "";
  if (typeof val === "object" && val !== null && "value" in val) {
    return parseFloat((val as { value: unknown }).value as string) ?? "";
  }
  if (typeof val === "string" && isNumericValue(val)) return toNumber(val);
  const num = parseFloat(String(val));
  if (!Number.isNaN(num) && isFinite(num)) return num;
  return String(val).toLowerCase();
}

/** Alignement par défaut : nombre → droite, sinon gauche. Surchargeable via col.align. */
function getColumnAlign(
  col: TableColumn,
  data: Record<string, unknown>[]
): "left" | "center" | "right" {
  if (col.align) return col.align;
  const val = groupedAmount(data[0]?.[col.key], col);
  if (val != null && typeof val === "number" && Number.isFinite(val)) return "right";
  if (val != null && typeof val === "string" && /^-?\d+([.,]\d+)?\s*%?$/.test(val.trim())) return "right";
  return "left";
}

function isNumericValue(val: unknown): val is number {
  if (val == null) return false;
  if (typeof val === "number" && Number.isFinite(val)) return true;
  if (typeof val === "string" && /^-?\d+([.,]\d+)?\s*%?$/.test(val.trim())) return true;
  return false;
}

function toNumber(val: unknown): number {
  if (typeof val === "number") return val;
  return parseFloat(String(val).replace(",", ".")) || 0;
}

function filterValue(value: unknown): string {
  return value == null ? "" : String(value);
}

/** A string[] filter must be reversible on this column. Do not conflate a
 * number and its string representation, or two different composite cells. */
function columnChoices(data: TableProps["data"], key: string, selected: string[]): string[] | null {
  const values = new Set<string>();
  let kind: string | undefined;
  let missing = false;
  for (const row of data) {
    const v = row[key];
    if (v == null) {
      missing = true;
      continue;
    }
    const type = typeof v;
    if (!(type === "string" || type === "boolean" || (type === "number" && Number.isFinite(v)))) return null;
    if (kind !== undefined && type !== kind) return null;
    kind = type;
    values.add(String(v));
  }
  if (missing && values.has("")) return null;
  if (missing) values.add("");
  return [...new Set([...values, ...selected])];
}

interface ColumnFilterProps {
  label: string;
  selected: string[] | undefined;
  options: string[] | null;
  strings: (typeof STRINGS)[keyof typeof STRINGS];
  onApply: (selection?: string[]) => void;
}

function ColumnFilter({ label, selected, options, strings, onApply }: ColumnFilterProps) {
  const [draft, setDraft] = useState<string[] | null>(null);
  const initial = useRef<string[]>([]);
  const control = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const open = draft !== null;
  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent | FocusEvent) => {
      if (event.target instanceof Node && !control.current?.contains(event.target)) setDraft(null);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);
  const close = () => {
    setDraft(null);
    button.current?.focus();
  };
  return (
    <span className="bpm-table-filter" ref={control} onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); close(); } }}>
      <button type="button" ref={button} aria-expanded={open}
        disabled={!options && !selected} title={options ? undefined : strings.unsupported}
        aria-label={strings.prefix + label}
        onClick={() => {
          if (open) return close();
          initial.current = selected ?? options ?? [];
          setDraft(initial.current);
        }}>
        {strings.filter}{selected && ` (${selected.length})`}
      </button>
      {draft && (
        <span role="group" aria-label={label} className="bpm-table-filter-options">
          {!options && <span>{strings.unsupported}</span>}
          {options?.map(value => (
            <label key={value}>
              <input type="checkbox" checked={draft.includes(value)}
                onChange={(e) => setDraft(e.target.checked ? [...draft, value] : draft.filter(v => v !== value))} />
              {value || strings.blank}
            </label>
          ))}
          <button type="button" disabled={!options} onClick={() => {
            const chosen = new Set(draft);
            if (chosen.size !== initial.current.length || initial.current.some(value => !chosen.has(value))) {
              onApply(draft);
            }
            close();
          }}>{strings.apply}</button>
          <button type="button" onClick={() => { if (selected !== undefined) onApply(); close(); }}>{strings.clear}</button>
        </span>
      )}
    </span>
  );
}

export function Table({
  columns,
  data = [],
  striped = true,
  hover = true,
  onRowClick,
  defaultSortColumn = null,
  defaultSortDirection = "asc",
  name = null,
  keyColumn = null,
  className = "",
  valueLocale = "fr-FR",
  valueDecimals = 0,
  valueGrouping = true,
  minWidth,
  trackContext = false,
  emptyMessage,
  loading = false,
  error = null,
  density = "normal",
  totalsLabel,
  filters,
  onFiltersChange,
}: TableProps) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  const effEmptyMessage = emptyMessage ?? t.emptyMessage;
  const isMobile = useIsMobile(768);

  const [localFilters, setLocalFilters] = useState<Record<string, string[]>>({});
  const active = filters ?? localFilters;
  const filterColumns = columns.filter(col => col.filterable);
  const activeColumn = filterColumns.find(col => Object.prototype.hasOwnProperty.call(active, col.key));
  const optionsByKey = useMemo(() => {
    const entries = columns.filter(col => col.filterable).map(col => {
      const selected = Object.prototype.hasOwnProperty.call(active, col.key) ? active[col.key] : [];
      return [col.key, columnChoices(data, col.key, selected)] as const;
    });
    return new Map(entries);
  }, [columns, data, active]);
  const incompatibleFilter = activeColumn && optionsByKey.get(activeColumn.key) === null && filters === undefined;
  const displayError = error || (incompatibleFilter ? t.unsupported : null);
  const visible = useMemo(() => {
    if (incompatibleFilter) return [];
    if (filters !== undefined || !activeColumn) return data;
    const allowed = new Set(active[activeColumn.key]);
    return data.filter(row => allowed.has(filterValue(row[activeColumn.key])));
  }, [incompatibleFilter, filters, activeColumn, data, active]);
  const apply = (key: string, selection?: string[]) => {
    const next = selection === undefined ? {} : { [key]: selection };
    if (filters === undefined) setLocalFilters(next);
    onFiltersChange?.(next);
  };
  useBPMContext(
    {
      type: "table",
      label: name ?? "Tableau",
      data: visible,
      metadata: {
        columns: columns.map((c) => (typeof c.label === "string" ? c.label : c.key)),
        rowCount: visible.length,
      },
    },
    trackContext === true
  );
  const [sortColumn, setSortColumn] = useState<string | null>(defaultSortColumn);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">(defaultSortDirection);

  const locale = valueLocale ?? "fr-FR";
  const formatNumber = (n: number, decimals: number) =>
    n.toLocaleString(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: valueGrouping,
    });

  const formatCellValue = (value: unknown, col: TableColumn): React.ReactNode => {
    const val = groupedAmount(value, col);
    if (val == null) return "—";
    if (isNumericValue(val)) {
      const num = toNumber(val);
      const decimals = col.decimals ?? valueDecimals;
      const formatted = formatNumber(num, decimals);
      if (col.context) {
        const j = interpret(num, col.context);
        const difference = j.level.difference ?? num - col.context.reference;
        return (
          <span
            data-judgment={j.level.status}
            title={`écart ${difference >= 0 ? "+" : ""}${difference} vs repère ${col.context.reference}`}
            style={{
              color: judgmentColor(j),
              fontWeight: j.level.status === "unfavorable" ? 600 : undefined,
            }}
          >
            {formatted}
          </span>
        );
      }
      return formatted;
    }
    return String(val);
  };

  const handleSort = (columnKey: string) => {
    if (sortColumn === columnKey) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(columnKey);
      setSortDirection("asc");
    }
  };

  const sortedData = useMemo(() => {
    if (!sortColumn) return visible;
    const column = columns.find(col => col.key === sortColumn);
    return [...visible].sort((a, b) => {
      const aVal = getSortValue(groupedAmount(a[sortColumn], column));
      const bVal = getSortValue(groupedAmount(b[sortColumn], column));
      const aNum = typeof aVal === "number" ? aVal : 0;
      const bNum = typeof bVal === "number" ? bVal : 0;
      const bothNum = typeof aVal === "number" && typeof bVal === "number";
      if (bothNum) {
        return sortDirection === "asc" ? aNum - bNum : bNum - aNum;
      }
      const aStr = String(aVal);
      const bStr = String(bVal);
      return sortDirection === "asc"
        ? aStr.localeCompare(bStr)
        : bStr.localeCompare(aStr);
    });
  }, [visible, columns, sortColumn, sortDirection]);

  /* UN SEUL CADRE (fix 07/07 — « bordures non fermées aux angles ») : le
     wrapper porte l'unique bordure extérieure (+ radius) ; les cellules ne
     dessinent QUE les séparateurs internes (droite sauf dernière colonne,
     bas sauf dernière ligne). L'ancien double cadre (wrapper + `border`
     4 côtés par cellule) laissait des jointures ouvertes aux angles,
     surtout en radius 0. */
  const cellBorder = (colIdx: number, isLastRow: boolean): React.CSSProperties => ({
    borderStyle: "solid",
    borderColor: "var(--bpm-border, #e5e7eb)",
    borderWidth: `0 ${colIdx === columns.length - 1 ? "0" : "1px"} ${isLastRow ? "0" : "1px"} 0`,
  });

  const tableMinWidthStyle =
    !isMobile && minWidth != null ? { minWidth: `${minWidth}px` } : undefined;

  /* PIED DE TOTAUX — calculé sur `data`, donc sur ce qui est à l'écran. Un
     total portant sur des lignes non affichées mentirait : filtrer une liste et
     voir le total inchangé est le défaut classique de cette fonctionnalité.
     Émis SEULEMENT si au moins une colonne le demande ET qu'il y a des lignes :
     un pied « Total — » sous une table vide n'apprend rien. */
  const wantsTotals = columns.some((c) => c.total) && sortedData.length > 0 && !loading && !displayError;
  const totalFor = (col: TableColumn): string | null => {
    if (!col.total) return null;
    const bruts = sortedData.map((r) => r[col.key]);
    if (col.total === "count") {
      const n = bruts.filter((v) => v != null && v !== "").length;
      return formatNumber(n, 0);
    }
    const nombres = bruts.map(value => groupedAmount(value, col)).filter(isNumericValue).map(toNumber);
    /* Aucune valeur numérique : on ne rend RIEN plutôt que « 0 ». Un zéro
       fabriqué est une valeur qui ment, et c'est précisément ce qu'un total est
       censé ne jamais faire. */
    if (nombres.length === 0) return null;
    const somme = nombres.reduce((a, b) => a + b, 0);
    const val = col.total === "avg" ? somme / nombres.length : somme;
    return formatNumber(val, col.decimals ?? valueDecimals);
  };

  return (
    <div
      className={`bpm-table-wrapper overflow-auto max-h-[calc(100vh-220px)] md:max-h-[calc(100vh-350px)] ${className}`}
      style={{
        border: "1px solid var(--bpm-border, #e5e7eb)",
        borderRadius: "var(--bpm-radius, 8px)",
        boxShadow: "none",
        outline: "none",
        overflowX: "auto",
        overflowY: "auto",
        backgroundColor: "var(--bpm-bg-primary, #ffffff)",
      }}
      data-name={name ?? undefined}
      data-key-column={keyColumn ?? undefined}
      aria-busy={loading || undefined}
    >
      <div className="bpm-table-container w-full" style={tableMinWidthStyle}>
        <table
          className={`bpm-table w-full border-collapse ${
            striped ? "bpm-table-striped" : ""
          } ${hover ? "bpm-table-hover" : ""} ${onRowClick ? "bpm-table-clickable" : ""}`}
          style={tableMinWidthStyle}
        >
          {activeColumn && !displayError && !loading && (
            <caption className="bpm-table-filter-count" aria-live="polite">{t.displayed} · {visible.length}</caption>
          )}
          <thead>
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  scope="col"
                  aria-sort={
                    sortColumn === col.key
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                  className={`bpm-table-th ${density === "compact" ? "px-2 py-1" : "px-3 py-2"} text-sm font-medium ${col.noWrap ? "bpm-table-th--nowrap" : ""} ${
                    sortColumn === col.key
                      ? `bpm-table-sorted bpm-table-sorted-${sortDirection}`
                      : ""
                  } ${col.className ?? ""}`}
                  style={{
                    textAlign: getColumnAlign(col, data),
                    cursor: col.key ? "pointer" : "default",
                    backgroundColor: "var(--bpm-bg-secondary, #f8fafc)",
                    ...cellBorder(idx, false),
                    color: "var(--bpm-text-secondary, #64748b)",
                  }}
                  onClick={() => col.key && handleSort(col.key)}
                >
                  <span className="flex items-center gap-2">
                    {col.label}
                    {col.filterable && (
                      <ColumnFilter label={typeof col.label === "string" ? col.label : col.key}
                        selected={Object.prototype.hasOwnProperty.call(active, col.key) ? active[col.key] : undefined}
                        options={optionsByKey.get(col.key) ?? null}
                        strings={t} onApply={(selection) => apply(col.key, selection)} />
                    )}
                    {sortColumn === col.key && (
                      <span className="bpm-table-sort-indicator" aria-hidden>
                        {sortDirection === "asc" ? " ↑" : " ↓"}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayError ? (
              <tr>
                <td
                  colSpan={columns.length}
                  role="alert"
                  className="px-3 py-8 text-center text-sm"
                  style={{
                    color: "var(--bpm-error, #dc2626)",
                    borderColor: "var(--bpm-border, #e5e7eb)",
                    backgroundColor: "var(--bpm-error-soft, #fef2f2)",
                  }}
                >
                  {displayError}
                </td>
              </tr>
            ) : loading ? (
              Array.from({ length: 3 }, (_, i) => (
                <tr key={`skeleton-${i}`} className="bpm-table-tr">
                  {columns.map((col, colIdx) => (
                    <td key={col.key || colIdx} className={`${density === "compact" ? "px-2 py-1" : "px-3 py-2"}`} style={cellBorder(colIdx, i === 2)}>
                      <span
                        className="inline-block w-full rounded animate-pulse"
                        style={{ height: 14, background: "var(--bpm-bg-secondary, #f1f5f9)" }}
                        aria-hidden
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : sortedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-3 py-12 text-center text-sm"
                  style={{
                    color: "var(--bpm-text-secondary, #64748b)",
                    borderColor: "var(--bpm-border, #e5e7eb)",
                    backgroundColor: "var(--bpm-bg-primary, #ffffff)",
                  }}
                >
                  <span style={{ display: "inline-block", marginBottom: 8, fontSize: "var(--bpm-font-size-lg, 1.125rem)" }} aria-hidden>—</span>
                  <div>{effEmptyMessage}</div>
                </td>
              </tr>
            ) : sortedData.map((row, rowIdx) => (
              <tr
                key={keyColumn && row[keyColumn] != null ? String(row[keyColumn]) : rowIdx}
                onClick={() => onRowClick?.(row)}
                className="bpm-table-tr"
                style={{
                  cursor: onRowClick ? "pointer" : "default",
                  color: "var(--bpm-text-primary, #111827)",
                }}
              >
                {columns.map((col, colIdx) => (
                  <td
                    key={col.key || colIdx}
                    className={`${density === "compact" ? "px-2 py-1" : "px-3 py-2"} text-sm ${col.className ?? ""}`}
                    style={{
                      textAlign: getColumnAlign(col, data),
                      ...cellBorder(colIdx, rowIdx === sortedData.length - 1),
                    }}
                  >
                    {col.render
                      ? col.render(row[col.key], row)
                      : formatCellValue(row[col.key], col)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {wantsTotals ? (
            <tfoot className="bpm-table-tfoot">
              <tr style={{ fontWeight: 600, color: "var(--bpm-text-primary, #111827)" }}>
                {columns.map((col, colIdx) => {
                  const v = totalFor(col);
                  return (
                    <td
                      key={col.key || colIdx}
                      className={`${density === "compact" ? "px-2 py-1" : "px-3 py-2"} text-sm`}
                      style={{
                        textAlign: getColumnAlign(col, data),
                        borderTop: "2px solid var(--bpm-border, #e5e7eb)",
                        background: "var(--bpm-bg-secondary, #f8fafc)",
                      }}
                    >
                      {/* Le libellé va dans la PREMIÈRE colonne sans total —
                          sinon il écraserait un chiffre. Si toutes en portent
                          un, il n'est pas rendu : les chiffres priment. */}
                      {v ?? (colIdx === columns.findIndex((c) => !c.total) ? (totalsLabel ?? "Total") : "")}
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
    </div>
  );
}
