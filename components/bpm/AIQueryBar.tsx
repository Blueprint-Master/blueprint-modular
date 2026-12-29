"use client";

import React, { useState } from "react";
import { useBpmLocale } from "./i18n";
import { Spinner } from "./Spinner";

/**
 * @component bpm.aiQueryBar
 * @description Barre de requête IA (langage naturel → résultat structuré).
 */
export interface AIQueryBarProps {
  onQuery: (question: string) => Promise<string>;
  placeholder?: string;
  suggestions?: string[];
  loading?: boolean;
  className?: string;
}

/**
 * @component bpm.aiQueryBar
 * @description Barre de requête IA permettant à l'utilisateur de poser des questions sur ses données avec suggestions et historique.
 * @example
 * bpm.aiQueryBar({ onQuery: async (q) => await fetchAnswer(q), suggestions: ["Quel est le CA ?"] })
 *
 * @param {object} props
 * @param {function} props.onQuery - Fonction asynchrone appelée lors de l'envoi d'une question. Obligatoire.
 * @param {string} [props.placeholder="Posez une question sur vos données..."] - Texte d'aide dans le champ. Optionnel.
 * @param {string[]} [props.suggestions=[]] - Liste de suggestions cliquables. Optionnel.
 * @param {boolean} [props.loading] - Force l'état de chargement. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.chatInterface, bpm.assistantPanel
 */
export function AIQueryBar({
  onQuery,
  placeholder: hint,
  suggestions = [],
  loading: loadingProp,
  className = "",
}: AIQueryBarProps) {
  const en = useBpmLocale() === "en";
  const placeholder = hint ?? (en ? "Ask about your data..." : "Posez une question sur vos données...");
  const [failed, setFailed] = useState(false);
  const pending = React.useRef(false);
  const [q, setQ] = useState("");
  const [ans, setAns] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [hist, setHist] = useState<string[]>([]);
  const [openHist, setOpenHist] = useState(false);
  const loading = !!loadingProp || busy;

  const run = async () => {
    const t = q.trim();
    if (!t || loading || pending.current) return;
    pending.current = true;
    setFailed(false);
    setBusy(true);
    setAns(null);
    try {
      const r = await onQuery(t);
      setAns(r);
      setHist((h) => [t, ...h.filter((x) => x !== t)].slice(0, 3));
    } catch {
      setFailed(true);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  return (
    <div className={`bpm-ai-query-bar ${className}`.trim()} style={{ maxWidth: 560, overflowWrap: "anywhere" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 14px",
          border: "1px solid var(--bpm-border)",
          borderRadius: "var(--bpm-radius)",
          background: "var(--bpm-surface)",
        }}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"
          style={{flexShrink:0, color:"var(--bpm-accent)"}} fill="currentColor">
          <path d="M10 3Q10 12 1 13Q10 14 10 23Q11 14 20 13Q11 12 10 3M19 0Q19 5 14 5Q19 6 19 10Q20 6 24 5Q20 5 19 0" />
        </svg>
        <input
          type="text"
          value={q}
          onChange={(e) => { setQ(e.target.value); setFailed(false); setAns(null); }}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
            e.preventDefault();
            if (!e.repeat) void run();
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          disabled={loading}
          style={{
            flex: 1,
            border: "none",
            minWidth: 0,
            outlineOffset: 3,
            fontSize: 15,
            background: "transparent",
            color: "var(--bpm-text-primary)",
          }}
        />
        {loading ? (
          <Spinner size="small" text="" />
        ) : (
          <button
            type="button"
            onClick={run}
            disabled={!q.trim()}
            style={{
              flexShrink: 0, whiteSpace: "nowrap", minHeight: 40, padding: "6px 12px",
              borderRadius: "var(--bpm-radius-sm)",
              border: "none",
              background: "var(--bpm-accent)",
              color: "var(--bpm-accent-contrast)",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {en ? "Send" : "Envoyer"}
          </button>
        )}
      </div>
      {suggestions.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
          {suggestions.map((s) => (
            <button
              key={s}
              disabled={loading}
              type="button"
              onClick={() => {
                setQ(s); setAns(null); setFailed(false);
              }}
              style={{
                minHeight: 36, maxWidth: "100%", overflowWrap: "anywhere", padding: "4px 10px",
                fontSize: 12,
                borderRadius: 999,
                border: "1px solid var(--bpm-border)",
                background: "var(--bpm-bg-secondary)",
                cursor: "pointer",
                color: "var(--bpm-text-primary)",
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      {failed && <p role="alert">{en ? "No answer received. Try again." : "Aucune réponse reçue. Réessayez."}</p>}
      {ans != null && (
        <div
          role="status"
          style={{
            marginTop: 12,
            padding: 12,
            borderRadius: "var(--bpm-radius)",
            border: "1px solid var(--bpm-border)",
            background: "var(--bpm-bg-secondary)",
            fontSize: 14,
            color: "var(--bpm-text-primary)",
            whiteSpace: "pre-wrap",
          }}
        >
          {ans}
        </div>
      )}
      {hist.length > 0 && (
        <div style={{ marginTop: 10 }}>
          <button
            type="button"
            onClick={() => setOpenHist(!openHist)}
            style={{ fontSize: 12, border: "none", background: "none", color: "var(--bpm-accent)", cursor: "pointer" }}
          >
            {en ? "History" : "Historique"} ({hist.length})
          </button>
          {openHist && (
            <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: 13, color: "var(--bpm-text-secondary)" }}>
              {hist.map((h) => (
                <li key={h}>
                  <button type="button" disabled={loading} onClick={() => {setQ(h); setAns(null); setFailed(false);}} style={{ border: "none", background: "none", cursor: "pointer", color: "inherit", textAlign: "left" }}>
                    {h}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
