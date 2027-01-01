"use client";

import React, { useMemo, useState } from "react";
import { asCalendarDate, dateText, isCivilDate, isTimestamp } from "./calendar-days";
import { dayHeading } from "./event-date";
import { useBpmLocale, type BpmLocale } from "./i18n";

export interface ChangelogEntry {
  field: string;
  fieldLabel?: string;
  before: string | number | boolean | null;
  after: string | number | boolean | null;
  actor: string;
  date: string;
}

/**
 * @component bpm.changelog
 * @description Journal des modifications avec catégories et versions.
 */
export interface ChangelogProps {
  changes: ChangelogEntry[];
  groupByDate?: boolean;
  maxItems?: number;
  className?: string;
}

function fmt(v: string | number | boolean | null): string {
  if (v === null) return "—";
  return String(v);
}

/** Moment exact de la modification ; une date seule n'a pas d'heure à montrer. */
function when(value: string, locale: BpmLocale): string {
  const text = dateText(value);
  const date = isTimestamp(text) ? asCalendarDate(text) : null;
  if (!date) return text;
  const tag = locale === "en" ? "en-US" : "fr-FR";
  return isCivilDate(value) ? date.toLocaleDateString(tag) : date.toLocaleString(tag);
}

function initial(s: string): string {
  return s.trim().slice(0, 1).toUpperCase() || "?";
}

/**
 * @component bpm.changelog
 * @description Journal des modifications affichant avant/après avec acteur, date et regroupement optionnel par jour.
 * @example
 * bpm.changelog({ changes: [{ field: "prix", before: 100, after: 120, actor: "Marie", date: "2024-01-15T10:00:00Z" }] })
 *
 * @param {object} props
 * @param {ChangelogEntry[]} props.changes - Liste des modifications à afficher. Obligatoire.
 * @param {boolean} [props.groupByDate=false] - Regroupe par jour (Aujourd'hui, Hier, date). Optionnel.
 * @param {number} [props.maxItems] - Limite le nombre d'entrées affichées. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.activityFeed, bpm.timeline, bpm.diffViewer
 */
export function Changelog({ changes, groupByDate = false, maxItems, className = "" }: ChangelogProps) {
  const locale = useBpmLocale();
  const [expanded, setExpanded] = useState(false);
  const limit = maxItems ?? changes.length;
  const slice = expanded ? changes : changes.slice(0, limit);

  const groups = useMemo(() => {
    if (!groupByDate) return [{ label: null as string | null, items: slice }];
    const m: { label: string; items: ChangelogEntry[] }[] = [];
    let cur = "";
    for (const c of slice) {
      const lab = dayHeading(c.date, locale);
      if (!m.length || lab !== cur) {
        m.push({ label: lab, items: [c] });
        cur = lab;
      } else {
        m[m.length - 1]!.items.push(c);
      }
    }
    return m.map((g) => ({ label: g.label as string | null, items: g.items }));
  }, [slice, groupByDate, locale]);

  return (
    <div className={`bpm-changelog ${className}`.trim()} role={slice.length ? "feed" : "region"} aria-label={locale === "en" ? "Change log" : "Journal des modifications"}>
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.label && (
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--bpm-text-secondary)", margin: "16px 0 8px" }}>{g.label}</div>
          )}
          {g.items.map((c, i) => (
            <article
              key={`${c.field}-${c.date}-${i}`}
              style={{
                display: "flex",
                gap: 12,
                padding: "12px 0",
                borderBottom: "1px solid var(--bpm-border)",
              }}
            >
              <div
                aria-hidden
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "color-mix(in srgb, var(--bpm-accent) 20%, var(--bpm-surface))",
                  color: "var(--bpm-accent)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 13,
                  flexShrink: 0,
                }}
              >
                {initial(c.actor)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, color: "var(--bpm-text-secondary)" }}>
                  {c.actor} · {when(c.date, locale)}
                </div>
                <div style={{ fontWeight: 600, marginTop: 4, color: "var(--bpm-text-primary)" }}>{c.fieldLabel ?? c.field}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 8 }}>
                  <span
                    style={{
                      textDecoration: "line-through",
                      color: "var(--bpm-error)",
                      fontSize: 14,
                      padding: "4px 8px",
                      borderRadius: "var(--bpm-radius-sm)",
                      background: "color-mix(in srgb, var(--bpm-error) 12%, transparent)",
                    }}
                  >
                    {fmt(c.before)}
                  </span>
                  <span aria-hidden style={{ color: "var(--bpm-text-secondary)" }}>
                    →
                  </span>
                  <span
                    style={{
                      color: "var(--bpm-success)",
                      fontSize: 14,
                      fontWeight: 500,
                      padding: "4px 8px",
                      borderRadius: "var(--bpm-radius-sm)",
                      background: "color-mix(in srgb, var(--bpm-success) 12%, transparent)",
                    }}
                  >
                    {fmt(c.after)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ))}
      {maxItems != null && changes.length > limit && !expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          style={{
            marginTop: 12,
            padding: 8,
            width: "100%",
            border: "1px solid var(--bpm-border)",
            borderRadius: "var(--bpm-radius)",
            background: "var(--bpm-surface)",
            color: "var(--bpm-accent)",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          {locale === "en" ? "Show more" : "Voir plus"}
        </button>
      )}
    </div>
  );
}
