"use client";

import React, { useCallback, useRef, useState } from "react";
import { Button } from "./Button";
import { useBpmLocale } from "./i18n";

const STRINGS = {
  fr: { placeholder: "Écrivez votre message...", send: "Envoyer", preview: "Aperçu" },
  en: { placeholder: "Type your message...", send: "Send", preview: "Preview" },
} as const;

/**
 * @component bpm.promptInput
 * @description Zone de saisie multi-lignes pour prompts IA avec auto-resize, compteur de tokens et envoi Ctrl+Enter.
 * @example
 * bpm.promptInput({ value: question, onChange: setQuestion, onSubmit: handleSend, placeholder: "Posez votre question...", isLoading: false })
 *
 * @param {object} props
 * @param {string} props.value - Contenu du prompt. Obligatoire.
 * @param {function} props.onChange - Callback au changement de texte. Obligatoire.
 * @param {function} props.onSubmit - Callback à l'envoi (Ctrl+Enter ou bouton). Obligatoire.
 * @param {string} [props.placeholder="Écrivez votre message..."] - Placeholder. Optionnel.
 * @param {boolean} [props.isLoading=false] - État de chargement (désactive l'envoi). Optionnel.
 * @param {boolean} [props.disabled=false] - Désactive la saisie et l'envoi. Optionnel.
 * @param {number} [props.maxLength] - Longueur maximale. Optionnel.
 * @param {boolean} [props.showTokenCount=false] - Affiche le compteur de tokens estimé. Optionnel.
 * @param {number} [props.minRows=3] - Nombre minimum de lignes. Optionnel.
 * @param {number} [props.maxRows=8] - Nombre maximum de lignes. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @parent bpm.chatInterface
 * @associated bpm.modelSelector, bpm.streamingText
 * @forbidden Saisie d'une ligne simple — utiliser bpm.input
 */
export interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  isLoading?: boolean;
  /** Désactive la zone de saisie et l’envoi (ex. chat désactivé). */
  disabled?: boolean;
  maxLength?: number;
  showTokenCount?: boolean;
  minRows?: number;
  maxRows?: number;
  /** Libellés pour un aperçu local. Le parent reste responsable des effets des callbacks. */
  localLabels?: boolean;
  className?: string;
}

const DEFAULT_MIN_ROWS = 3;
const DEFAULT_MAX_ROWS = 8;
const LINE_HEIGHT_PX = 24;

export function PromptInput({
  value,
  onChange,
  onSubmit,
  placeholder,
  isLoading = false,
  disabled: formDisabled = false,
  maxLength,
  showTokenCount = false,
  minRows = DEFAULT_MIN_ROWS,
  maxRows = DEFAULT_MAX_ROWS,
  localLabels = false,
  className = "",
}: PromptInputProps) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  const effPlaceholder = placeholder ?? t.placeholder;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [rows, setRows] = useState(minRows);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const v = e.target.value;
      if (maxLength != null && v.length > maxLength) return;
      onChange(v);
      // Auto-resize
      const ta = e.target;
      const lineCount = (ta.value.match(/\n/g) || []).length + 1;
      const next = Math.min(maxRows, Math.max(minRows, lineCount));
      setRows(next);
    },
    [onChange, maxLength, minRows, maxRows]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.nativeEvent.isComposing) return;
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (!value.trim() || isLoading || formDisabled) return;
        onSubmit(value);
      }
      if (e.key === "Escape") {
        if (value === "") (textareaRef.current as HTMLTextAreaElement | null)?.blur();
        else onChange("");
      }
    },
    [value, isLoading, formDisabled, onSubmit, onChange]
  );

  const handleSubmitClick = () => {
    if (!value.trim() || isLoading || formDisabled) return;
    onSubmit(value);
  };

  const tokenCount = showTokenCount ? Math.ceil(value.length / 4) : null;
  const submitDisabled = isLoading || formDisabled || !value.trim();

  return (
    <div
      className={className ? `bpm-prompt-input ${className}`.trim() : "bpm-prompt-input"}
      style={{
        width: "100%",
        minWidth: 0,
        border: "1px solid var(--bpm-border)",
        borderRadius: "var(--bpm-radius-md)",
        background: "var(--bpm-bg-primary)",
        overflow: "hidden",
      }}
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        aria-label={effPlaceholder}
        placeholder={effPlaceholder}
        disabled={isLoading || formDisabled}
        rows={rows}
        maxLength={maxLength}
        style={{
          width: "100%",
          minHeight: minRows * LINE_HEIGHT_PX,
          maxHeight: maxRows * LINE_HEIGHT_PX,
          padding: 12,
          border: "none",
          outline: "none",
          resize: "none",
          fontFamily: "inherit",
          fontSize: "var(--bpm-font-size-base)",
          lineHeight: LINE_HEIGHT_PX / 14,
          color: "var(--bpm-text-primary)",
          background: "transparent",
          boxSizing: "border-box",
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          padding: "8px 12px",
          borderTop: "1px solid var(--bpm-border)",
          background: "var(--bpm-bg-secondary)",
        }}
      >
        <span style={{ fontSize: "var(--bpm-font-size-sm)", color: "var(--bpm-text-muted)" }}>
          {maxLength != null && `${value.length} / ${maxLength}`}
          {showTokenCount && tokenCount != null && (maxLength != null ? " · " : "")}
          {showTokenCount && tokenCount != null && `~${tokenCount} tokens`}
        </span>
        <Button
          type="button"
          variant="primary"
          size="small"
          onClick={handleSubmitClick}
          disabled={submitDisabled}
        >
          {isLoading ? "..." : localLabels ? t.preview : t.send}
        </Button>
      </div>
    </div>
  );
}
