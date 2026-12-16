"use client";

import React, { useRef, useState } from "react";
import { useBpmLocale } from "./i18n";

export interface ExportColumn<T> {
  key: keyof T & string;
  header: string;
}

/**
 * @component bpm.exportButton
 * @description Bouton d'export de données (CSV, JSON, Excel).
 */
export interface ExportButtonProps<T extends Record<string, unknown>> {
  data: T[] | (() => T[]);
  filename: string;
  formats?: ("csv" | "json")[];
  columns?: ExportColumn<T>[];
  csvDelimiter?: ";" | ",";
  csvBOM?: boolean;
  /** Show the format choices in the document flow, without a popup. */
  inline?: boolean;
  /** Prefix formula-like text with an apostrophe in CSV only. */
  protectCsvText?: boolean;
  className?: string;
}

function escapeCsvCell(v: string, delimiter: string): string {
  const needs = v.includes(delimiter) || v.includes('"') || v.includes("\n") || v.includes("\r");
  let s = v.replace(/"/g, '""');
  return needs ? `"${s}"` : s;
}

function rowsToCsv<T extends Record<string, unknown>>(
  rows: T[],
  cols: ExportColumn<T>[],
  delimiter: string,
  bom: boolean,
  protect: boolean
): string {
  const cell = (text: string) => escapeCsvCell(
    protect && /^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/u.test(text) ? "'" + text : text,
    delimiter
  );
  const headers = cols.map((c) => cell(c.header));
  const lines = [headers.join(delimiter)];
  for (const row of rows) {
    lines.push(
      cols
        .map((c) => {
          const raw = row[c.key];
          const s = raw == null ? "" : typeof raw === "object" ? JSON.stringify(raw) : String(raw);
          return cell(s);
        })
        .join(delimiter)
    );
  }
  const body = lines.join("\r\n");
  return bom ? `\ufeff${body}` : body;
}

/**
 * @component bpm.exportButton
 * @description Bouton d'export avec menu déroulant pour télécharger en CSV ou JSON avec configuration BOM/délimiteur.
 * @example
 * bpm.exportButton({ data: rows, filename: "export", formats: ["csv", "json"], csvDelimiter: ";" })
 *
 * @param {object} props
 * @param {T[]|function} props.data - Données à exporter ou fonction retournant les données. Obligatoire.
 * @param {string} props.filename - Nom du fichier sans extension. Obligatoire.
 * @param {("csv"|"json")[]} [props.formats=["csv","json"]] - Formats proposés. Optionnel.
 * @param {ExportColumn[]} [props.columns] - Colonnes à exporter {key, header}. Optionnel.
 * @param {";"|","} [props.csvDelimiter=";"] - Délimiteur CSV. Optionnel.
 * @param {boolean} [props.csvBOM=true] - Ajoute le BOM UTF-8. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.table, bpm.dataExplorer
 */
export function ExportButton<T extends Record<string, unknown>>({
  data,
  filename,
  formats = ["csv", "json"],
  columns,
  csvDelimiter = ";",
  csvBOM = true,
  inline = false,
  protectCsvText = false,
  className = "",
}: ExportButtonProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const en = useBpmLocale() === "en";
  const [failed, setFailed] = useState(false);
  const csvLabel = csvDelimiter === ";" ? (en ? "semicolon" : "point-virgule") : (en ? "comma" : "virgule");
  const error = failed && <span role="alert">{en
    ? "Export unavailable. Check the data and try again."
    : "Export indisponible. Vérifiez les données et réessayez."}</span>;

  function download(kind: "csv" | "json") {
    try {
      // Resolve once, at the user's request. The schema must match this snapshot.
      const rows = typeof data === "function" ? data() : data;
      if (!Array.isArray(rows)) throw Error("Expected rows");
      let blob: Blob;
      if (kind === "json") {
        blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json;charset=utf-8" });
      } else {
        const cols = columns?.length ? columns : Object.keys(rows[0] ?? {}).map(
          key => ({ key: key as keyof T & string, header: key })
        );
        const text = rowsToCsv(rows, cols, csvDelimiter, csvBOM, protectCsvText);
        blob = new Blob([text], { type: "text/csv;charset=utf-8" });
      }
      const url = URL.createObjectURL(blob);
      try {
        const a = document.createElement("a");
        a.href = url;
        a.download = filename.replace(/\.[^.]+$/, "") + "." + kind;
        a.click();
      } finally {
        setTimeout(URL.revokeObjectURL.bind(URL, url), 0);
      }
      setOpen(false);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  if (inline) return (
    <div className={className} role="group" aria-label={en ? "Export" : "Exporter"}>
      {formats.includes("csv") && <button type="button" onClick={() => download("csv")}>
        {en ? "Download CSV" : "Télécharger CSV"}
      </button>}
      {formats.includes("json") && <button type="button" onClick={() => download("json")}>
        {en ? "Download JSON" : "Télécharger JSON"}
      </button>}
      {error}
    </div>
  );

  return (
    <div ref={containerRef} className={className} style={{ position: "relative", display: "inline-block" }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          padding: "8px 12px",
          borderRadius: "var(--bpm-radius-sm)",
          border: "1px solid var(--bpm-border)",
          background: "var(--bpm-surface)",
          color: "var(--bpm-text-primary)",
          cursor: "pointer",
          fontSize: 13,
        }}
      >
        {en ? "Export" : "Exporter"} ▾
      </button>
      {open ? (
        <ul
          role="menu"
          style={{
            position: "absolute",
            right: 0,
            top: "100%",
            margin: "4px 0 0",
            padding: 4,
            listStyle: "none",
            minWidth: 140,
            zIndex: 40,
            borderRadius: "var(--bpm-radius-sm)",
            border: "1px solid var(--bpm-border)",
            background: "var(--bpm-surface)",
            boxShadow: "var(--bpm-shadow-sm)",
          }}
        >
          {formats.includes("csv") ? (
            <li role="none">
              <button
                type="button"
                role="menuitem"
                onClick={() => download("csv")}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "6px 10px",
                  border: "none",
                  background: "transparent",
                  color: "var(--bpm-text-primary)",
                  cursor: "pointer",
                  fontSize: 13,
                  borderRadius: "var(--bpm-radius-sm)",
                }}
              >
                CSV ({csvLabel}
                {csvBOM ? ", BOM" : ""})
              </button>
            </li>
          ) : null}
          {formats.includes("json") ? (
            <li role="none">
              <button
                type="button"
                role="menuitem"
                onClick={() => download("json")}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "6px 10px",
                  border: "none",
                  background: "transparent",
                  color: "var(--bpm-text-primary)",
                  cursor: "pointer",
                  fontSize: 13,
                  borderRadius: "var(--bpm-radius-sm)",
                }}
              >
                JSON
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
      {error}
    </div>
  );
}
