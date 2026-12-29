"use client";

import React, { useMemo, useState } from "react";
import { Input } from "./Input";
import { Button } from "./Button";
import { Pagination } from "./Pagination";
import { useBpmLocale } from "./i18n";

const STRINGS = {
  fr: {
    searchPlaceholder: "Rechercher...",
    noResults: "Aucun résultat",
    exportCsv: "Exporter CSV",
  },
  en: {
    searchPlaceholder: "Search...",
    noResults: "No results",
    exportCsv: "Export CSV",
  },
} as const;

export interface ColumnDef {
  key: string;
  label: string;
  type?: "text" | "number" | "date" | "badge";
  sortable?: boolean;
  filterable?: boolean;
}

export interface DataExplorerClassicProps {
  mode?: "classic";
  data: Record<string, unknown>[];
  columns?: ColumnDef[];
  title?: string;
  searchable?: boolean;
  exportable?: boolean;
  pageSize?: number;
  className?: string;
}

function inferColumns(data: Record<string, unknown>[]): ColumnDef[] {
  if (data.length === 0) return [];
  const keys = Object.keys(data[0]!);
  return keys.map((key) => {
    const val = data[0]![key];
    let type: ColumnDef["type"] = "text";
    if (typeof val === "number") type = "number";
    else if (val instanceof Date || (typeof val === "string" && /^\d{4}-\d{2}-\d{2}/.test(val)))
      type = "date";
    return { key, label: key, type, sortable: true, filterable: true };
  });
}

function formatCell(value: unknown, type: ColumnDef["type"]): React.ReactNode {
  if (value == null) return "—";
  if (type === "date") {
    const d = value instanceof Date ? value : new Date(String(value));
    return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString("fr-FR");
  }
  if (type === "number") return Number(value).toLocaleString("fr-FR");
  if (type === "badge")
    return (
      <span
        style={{
          display: "inline-block",
          padding: "2px 8px",
          borderRadius: "var(--bpm-radius-sm)",
          background: "var(--bpm-bg-tertiary)",
          fontSize: "var(--bpm-font-size-sm)",
        }}
      >
        {String(value)}
      </span>
    );
  return String(value);
}

/**
 * @component bpm.dataExplorerClassic
 * @description Explorateur de données classique avec table triable, recherche, pagination et export CSV.
 * @example
 * bpm.dataExplorerClassic({ data: [...], columns: [...], searchable: true, exportable: true })
 *
 * @param {object} props
 * @param {Record<string, unknown>[]} props.data - Données à afficher. Obligatoire.
 * @param {ColumnDef[]} [props.columns] - Définition des colonnes (auto-inféré si absent). Optionnel.
 * @param {string} [props.title] - Titre de l'explorateur. Optionnel.
 * @param {boolean} [props.searchable=true] - Active la recherche. Optionnel.
 * @param {boolean} [props.exportable=false] - Active l'export CSV. Optionnel.
 * @param {number} [props.pageSize=20] - Nombre d'éléments par page. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.table, bpm.pagination, bpm.input
 */
export function DataExplorerClassic({
  data,
  columns: columnsProp,
  title,
  searchable = true,
  exportable = false,
  pageSize = 20,
  className = "",
}: DataExplorerClassicProps) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  const columns = useMemo(() => columnsProp ?? inferColumns(data), [columnsProp, data]);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = data;
    if (search.trim()) {
      const s = search.trim().toLowerCase();
      list = list.filter((row) => columns.some(({ key }) => String(row[key] ?? "").toLowerCase().includes(s)));
    }
    if (sortKey) {
      list = [...list].sort((a, b) => {
        const va = a[sortKey];
        const vb = b[sortKey];
        const cmp =
          typeof va === "number" && typeof vb === "number"
            ? va - vb
            : String(va ?? "").localeCompare(String(vb ?? ""));
        return sortDir === "asc" ? cmp : -cmp;
      });
    }
    return list;
  }, [data, columns, search, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  // Commit the surviving page so later growth does not restore an inaccessible page.
  if (currentPage !== page) setPage(currentPage);
  const start = (currentPage - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  const handleExportCsv = () => {
    // Export the entire filtered selection, including rows on other pages.
    const cell = (value: unknown) => {
      let text = value == null ? "" : String(value);
      if (typeof value === "string" && /^\s*[=+@-]/.test(text)) text = "'" + text;
      return /[;"\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
    };
    const headers = columns.map(c => cell(c.label)).join(";");
    const rows = filtered.map(row => columns.map(c => cell(row[c.key])).join(";"));
    const blob = new Blob(["\uFEFF" + [headers, ...rows].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "export.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className={className ? `bpm-data-explorer ${className}`.trim() : "bpm-data-explorer"}
      style={{
        border: "1px solid var(--bpm-border)",
        borderRadius: "var(--bpm-radius-md)",
        overflow: "hidden",
        background: "var(--bpm-bg-primary)",
      }}
    >
      {(title || searchable || exportable) && (
        <div
          className="bpm-data-explorer-toolbar"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 12,
            padding: "12px 12px",
            borderBottom: "1px solid var(--bpm-border)",
            background: "var(--bpm-bg-secondary)",
          }}
        >
          {title && (
            <h3 style={{ margin: 0, fontSize: "var(--bpm-font-size-lg)", fontWeight: 600, color: "var(--bpm-text)" }}>
              {title}
            </h3>
          )}
          {searchable && (
            <Input value={search} onChange={value => { setSearch(value); setPage(1); }} aria-label={t.searchPlaceholder} placeholder={t.searchPlaceholder} type="search" />
          )}
          {exportable && (
            <Button type="button" variant="outline" size="small" onClick={handleExportCsv}>
              {t.exportCsv}
            </Button>
          )}
        </div>
      )}
      <div className="bpm-data-explorer-table-wrap" style={{ overflowX: "auto", paddingLeft: 12, paddingRight: 12 }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "var(--bpm-font-size-base)",
            color: "var(--bpm-text-primary)",
          }}
        >
          <thead>
            <tr style={{ background: "var(--bpm-bg-secondary)" }}>
              {columns.map((col, colIndex) => (
                <th
                  key={col.key}
                  aria-sort={sortKey === col.key ? (sortDir === "asc" ? "ascending" : "descending") : undefined}
                  style={{
                    padding: "10px 12px",
                    paddingLeft: colIndex === 0 ? 0 : 12,
                    textAlign: "left",
                    borderBottom: "1px solid var(--bpm-border)",
                    fontWeight: 600,
                  }}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSortKey(col.key);
                        setSortDir((d) => (sortKey === col.key && d === "asc" ? "desc" : "asc"));
                      }}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "var(--bpm-text-primary)",
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                    >
                      {col.label} {sortKey === col.key ? (sortDir === "asc" ? "↑" : "↓") : ""}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map((row, i) => (
              <tr key={i} style={{ borderBottom: "1px solid var(--bpm-border)" }}>
                {columns.map((col, colIndex) => (
                  <td key={col.key} style={{ padding: "10px 12px", paddingLeft: colIndex === 0 ? 0 : 12 }}>
                    {formatCell(row[col.key], col.type)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {search.trim() && !filtered.length && <p role="status" style={{ padding: 12 }}>{t.noResults}</p>}
      {totalPages > 1 && (
        <div style={{ padding: 12, borderTop: "1px solid var(--bpm-border)" }}>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
            pageSize={pageSize}
            totalItems={filtered.length}
          />
        </div>
      )}
    </div>
  );
}
