"use client";

import React from "react";
import { formatEventDate } from "./event-date";
import { useBpmLocale } from "./i18n";

export interface StatusTrackerStage {
  label: string;
  status: "completed" | "current" | "pending" | "error";
  date?: string;
  actor?: string;
  description?: string;
}

/**
 * @component bpm.statusTracker
 * @description Suivi de statut en étapes (completed/current/pending/error).
 */
export interface StatusTrackerProps {
  stages: StatusTrackerStage[];
  direction?: "horizontal" | "vertical";
  compact?: boolean;
  className?: string;
}

/**
 * @component bpm.statusTracker
 * @description Historique réel d'un objet : étapes completed / current / pending / error.
 * @example
 * bpm.statusTracker({ stages: [{ label: "Reçu", status: "completed" }, { label: "En cours", status: "current" }, { label: "Livré", status: "pending" }] })
 * @props
 * - stages (StatusTrackerStage[], obligatoire) — Étapes { label, status: completed|current|pending|error } — la clé est `status` (pas `state`).
 *   `date` (ISO, optionnel) : une date seule (AAAA-MM-JJ) s'affiche sans heure, un texte déjà rédigé tel quel.
 * - direction ("horizontal"|"vertical", optionnel) — Orientation. Default: "horizontal".
 * - compact (boolean, optionnel) — Affichage condensé. Default: false.
 * - className (string, optionnel) — Classes CSS additionnelles.
 * @parent bpm.card, bpm.masterDetail, bpm.page
 * @associated bpm.stepper, bpm.timeline, bpm.badge
 * @forbidden Saisie multi-étapes — utiliser bpm.stepper/wizardForm
 */
export function StatusTracker({
  stages,
  direction = "horizontal",
  compact = false,
  className = "",
}: StatusTrackerProps) {
  const locale = useBpmLocale();
  const en = locale === "en";
  const n = stages.length;
  const completed = stages.filter((s) => s.status === "completed").length;
  const progress = n > 0 ? (completed / n) * 100 : 0;

  if (direction === "horizontal" && !compact) {
    return (
      <div className={`bpm-status-tracker ${className}`.trim()} role="region" aria-label={en ? "Status tracker" : "Suivi de statut"}>
        <div
          style={{
            height: 8,
            borderRadius: 999,
            background: "var(--bpm-border)",
            overflow: "hidden",
            marginBottom: 16,
          }}
        >
          <div style={{ height: "100%", width: `${progress}%`, background: "var(--bpm-accent)", transition: "width 0.25s ease" }} />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {stages.map((s, i) => (
            <div
              key={i}
              style={{
                flex: "1 1 160px",
                padding: 12,
                borderRadius: "var(--bpm-radius)",
                border: "1px solid var(--bpm-border)",
                background: "var(--bpm-surface)",
                boxShadow: "var(--bpm-shadow-sm)",
              }}
            >
              <div style={{ fontWeight: s.status === "current" ? 600 : 500, color: s.status === "error" ? "var(--bpm-error)" : "var(--bpm-text-primary)" }}>
                {s.label}
              </div>
              {s.date ? <div style={{ fontSize: 12, color: "var(--bpm-text-secondary)", marginTop: 6 }}>{formatEventDate(s.date, locale)}</div> : null}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (direction === "horizontal" && compact) {
    return (
      <div className={`bpm-status-tracker ${className}`.trim()} role="region" aria-label={en ? "Status tracker" : "Suivi de statut"}>
        <div
          style={{
            height: 8,
            borderRadius: 999,
            background: "var(--bpm-border)",
            overflow: "hidden",
            marginBottom: 16,
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: "var(--bpm-accent)",
              transition: "width 0.25s ease",
            }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
          {stages.map((s, i) => (
            <div key={i} style={{ flex: "1 1 72px", textAlign: "center", minWidth: 64 }}>
              <div
                aria-hidden
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  margin: "0 auto 6px",
                  background:
                    s.status === "completed"
                      ? "var(--bpm-success)"
                      : s.status === "current"
                        ? "var(--bpm-accent)"
                        : s.status === "error"
                          ? "var(--bpm-error)"
                          : "transparent",
                  border:
                    s.status === "pending"
                      ? "2px dashed var(--bpm-border)"
                      : s.status === "current"
                        ? "2px solid var(--bpm-accent)"
                        : "none",
                }}
              />
              <div style={{ fontSize: 11, fontWeight: s.status === "current" ? 600 : 400, color: "var(--bpm-text-primary)" }}>
                {s.label}
              </div>
              {s.date ? (
                <div style={{ fontSize: 10, color: "var(--bpm-text-secondary)", marginTop: 2 }}>{formatEventDate(s.date, locale)}</div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`bpm-status-tracker ${className}`.trim()} role="region" aria-label={en ? "Status tracker" : "Suivi de statut"}>
      <div
        style={{
          height: 8,
          borderRadius: 999,
          background: "var(--bpm-border)",
          overflow: "hidden",
          marginBottom: 20,
          maxWidth: direction === "vertical" ? 280 : undefined,
        }}
      >
        <div style={{ height: "100%", width: `${progress}%`, background: "var(--bpm-accent)", transition: "width 0.25s ease" }} />
      </div>
      <ol
        style={{
          listStyle: "none",
          margin: 0,
          padding: 0,
          display: "flex",
          flexDirection: direction === "vertical" ? "column" : "row",
          flexWrap: direction === "horizontal" ? "wrap" : undefined,
          gap: direction === "vertical" ? 12 : 16,
        }}
      >
        {stages.map((s, i) => (
          <li
            key={i}
            style={{
              flex: direction === "horizontal" ? "1 1 200px" : undefined,
              padding: 12,
              borderRadius: "var(--bpm-radius)",
              border: "1px solid var(--bpm-border)",
              background: "var(--bpm-surface)",
              boxShadow: "var(--bpm-shadow-sm)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span aria-hidden style={{ fontSize: 14 }}>
                {s.status === "completed" ? "✓" : s.status === "error" ? "✕" : s.status === "current" ? "●" : "○"}
              </span>
              <span style={{ fontWeight: s.status === "current" ? 600 : 500, color: s.status === "error" ? "var(--bpm-error)" : "var(--bpm-text-primary)" }}>
                {s.label}
              </span>
              {s.status === "current" && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    padding: "2px 8px",
                    borderRadius: 999,
                    background: "color-mix(in srgb, var(--bpm-accent) 18%, transparent)",
                    color: "var(--bpm-accent)",
                  }}
                >
                  {en ? "In progress" : "En cours"}
                </span>
              )}
            </div>
            {s.date ? <div style={{ fontSize: 12, color: "var(--bpm-text-secondary)" }}>{formatEventDate(s.date, locale)}</div> : null}
            {s.actor && <div style={{ fontSize: 12, color: "var(--bpm-text-secondary)", marginTop: 4 }}>{s.actor}</div>}
            {s.description && <div style={{ fontSize: 13, color: "var(--bpm-text-secondary)", marginTop: 8 }}>{s.description}</div>}
          </li>
        ))}
      </ol>
    </div>
  );
}
