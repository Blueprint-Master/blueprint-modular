"use client";

import React, { useState, useRef, useLayoutEffect } from "react";
import { usePopupHost, usePopupEscape } from "./dialog-layer";
import { useBpmLocale } from "./i18n";

const usePopupLayout = typeof window === "undefined" ? React.useEffect : useLayoutEffect;

const STRINGS = {
  fr: {
    selectModel: "Sélectionner un modèle",
    contextWindowTitle:
      "Fenêtre de contexte : nombre de tokens que le modèle peut traiter en une fois",
  },
  en: {
    selectModel: "Select a model",
    contextWindowTitle:
      "Context window: number of tokens the model can process at once",
  },
} as const;

/**
 * @component bpm.modelSelector
 * @description Sélecteur de modèle IA avec dropdown groupé par fournisseur et affichage des capacités.
 * @example
 * bpm.modelSelector({ models: [{ id: "gpt-4", label: "GPT-4", provider: "OpenAI" }], selected: "gpt-4", onChange: setModel })
 *
 * @param {object} props
 * @param {ModelOption[]} props.models - Liste des modèles disponibles. Obligatoire.
 * @param {string} props.selected - ID du modèle sélectionné. Obligatoire.
 * @param {function} props.onChange - Callback au changement de sélection. Obligatoire.
 * @param {boolean} [props.showCapabilities=true] - Affiche les capacités et fenêtre de contexte. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.chatInterface, bpm.promptInput
 * @parent bpm.promptInput, bpm.chatInterface, bpm.card
 * @forbidden Sélection générique — utiliser bpm.selectbox
 */
export interface ModelOption {
  id: string;
  label: string;
  provider: string;
  capabilities?: string[];
  contextWindow?: number;
}

/**
 * @component bpm.modelSelector
 * @description Sélecteur de modèle IA (par fournisseur, capacités).
 */
export interface ModelSelectorProps {
  models: ModelOption[];
  selected: string;
  onChange: (modelId: string) => void;
  showCapabilities?: boolean;
  className?: string;
}

export function ModelSelector({
  models,
  selected,
  onChange,
  showCapabilities = true,
  className = "",
}: ModelSelectorProps) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  const [open, setOpen] = useState(false);
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
  const triggerRef = useRef<HTMLDivElement>(null);
  const portal = usePopupHost(triggerRef);

  const selectedModel = models.find((m) => m.id === selected);
  const byProvider = models.reduce<Record<string, ModelOption[]>>((acc, m) => {
    if (!acc[m.provider]) acc[m.provider] = [];
    acc[m.provider].push(m);
    return acc;
  }, Object.create(null));

  usePopupLayout(() => {
    const view = triggerRef.current?.ownerDocument.defaultView;
    if (!open || !view) return;
    const update = () => {
      if (!triggerRef.current) return;
      const rect = triggerRef.current.getBoundingClientRect();
      const width = Math.min(400, Math.max(280, rect.width), view.innerWidth - 16);
      const above = rect.top - 12;
      const below = view.innerHeight - rect.bottom - 12;
      const flip = below < 320 && above > below;
      setDropdownStyle({
          position: "fixed",
          ...(flip ? { bottom: view.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
          left: Math.max(8, Math.min(rect.left, view.innerWidth - width - 8)),
          width,
          boxSizing: "border-box",
          overflowWrap: "anywhere",
          maxHeight: Math.max(0, Math.min(320, flip ? above : below)),
          overflowY: "auto",
          overflowX: "hidden",
          border: "1px solid var(--bpm-border)",
          borderRadius: "var(--bpm-radius)",
          background: "var(--bpm-bg-primary)",
          boxShadow: "var(--bpm-shadow)",
          zIndex: 9999,
        });
    };
    update();
    view.addEventListener("scroll", update, true);
    view.addEventListener("resize", update);
    return () => {
      view.removeEventListener("scroll", update, true);
      view.removeEventListener("resize", update);
    };
  }, [open, models.length]);

  const button = useRef<HTMLButtonElement>(null);
  usePopupEscape(button, open, () => setOpen(false));

  const dropdownContent =
    open &&
    typeof document !== "undefined" && (
      <>
        <div
          role="presentation"
          style={{ position: "fixed", inset: 0, zIndex: 9998 }}
          onClick={() => setOpen(false)}
        />
        <div
          data-bpm-popup=""
          style={{ ...dropdownStyle }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div style={{ overflow: "hidden", borderRadius: "inherit" }}>
            {Object.entries(byProvider).map(([provider, list]) => (
              <div key={provider}>
                <div
                  style={{
                    padding: "6px 12px",
                    fontSize: "10px",
                    fontWeight: 600,
                    color: "var(--bpm-text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    background: "var(--bpm-bg-secondary)",
                  }}
                >
                  {provider}
                </div>
                {list.map((m) => (
                  <button
                    key={m.id}
                    aria-label={m.label + " · " + provider}
                    aria-pressed={m.id === selected}
                    type="button"
                    onClick={() => {
                      onChange(m.id);
                      button.current?.focus();
                      setOpen(false);
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "10px 12px",
                      border: "none",
                      background: m.id === selected ? "var(--bpm-bg-secondary)" : "transparent",
                      color: "var(--bpm-text)",
                      fontSize: "var(--bpm-font-size-base)",
                      cursor: "pointer",
                    }}
                  >
                    <div style={{ fontWeight: m.id === selected ? 600 : 400 }}>{m.label}</div>
                    {showCapabilities && (m.capabilities?.length ?? 0) > 0 && (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 4,
                          marginTop: 4,
                          fontSize: "var(--bpm-font-size-sm)",
                          color: "var(--bpm-text-muted)",
                        }}
                      >
                        {m.capabilities!.map((c) => (
                          <span
                            key={c}
                            style={{
                              padding: "2px 6px",
                              borderRadius: "var(--bpm-radius-sm)",
                              background: "var(--bpm-bg-tertiary)",
                            }}
                          >
                            {c}
                          </span>
                        ))}
                        {m.contextWindow != null && (
                          <span
                            title={t.contextWindowTitle}
                            style={{
                              padding: "2px 6px",
                              borderRadius: "var(--bpm-radius-sm)",
                              background: "var(--bpm-bg-tertiary)",
                            }}
                          >
                            {m.contextWindow.toLocaleString()} ctx
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </>
    );

  return (
    <div
      ref={triggerRef}
      className={className ? `bpm-model-selector ${className}`.trim() : "bpm-model-selector"}
      style={{ position: "relative", display: "inline-block", maxWidth: "100%" }}
    >
      <button
        type="button"
        ref={button}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 12px",
          border: "1px solid var(--bpm-border)",
          borderRadius: "var(--bpm-radius)",
          background: "var(--bpm-bg-primary)",
          color: "var(--bpm-text)",
          fontSize: "var(--bpm-font-size-base)",
          cursor: "pointer",
          minWidth: "min(180px, 100%)", maxWidth: "100%", overflowWrap: "anywhere",
        }}
      >
        <span style={{ flex: 1, textAlign: "left" }}>
          {selectedModel ? selectedModel.label : t.selectModel}
        </span>
        <span style={{ color: "var(--bpm-text-muted)", fontSize: 10, lineHeight: 1 }} aria-hidden>
          {open ? "▲" : "▼"}
        </span>
      </button>
      {portal.render(dropdownContent)}
    </div>
  );
}
