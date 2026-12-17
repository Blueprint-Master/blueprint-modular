"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import { useBpmLocale } from "./i18n";
import { CodeBlock } from "./CodeBlock";

/**
 * @component bpm.jsonEditor
 * @description Éditeur JSON avec validation en temps réel, formatage automatique au blur et indicateur de validité.
 * @example
 * bpm.jsonEditor({ value: '{"key": "value"}', onChange: (v, valid) => console.log(v, valid) })
 *
 * @param {object} props
 * @param {string} props.value - Contenu JSON sous forme de chaîne. Obligatoire.
 * @param {function} props.onChange - Callback (value, isValid) appelé à chaque modification. Obligatoire.
 * @param {boolean} [props.readOnly=false] - Mode lecture seule (affiche un CodeBlock). Optionnel.
 * @param {string|number} [props.height=300] - Hauteur du textarea. Optionnel.
 * @param {boolean} [props.showValidation=true] - Affiche l'indicateur de validité. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.jsonViewer, bpm.codeBlock
 * @parent bpm.card, bpm.modal, bpm.drawer
 * @forbidden Affichage non éditable — utiliser bpm.jsonViewer
 */
export interface JsonEditorProps {
  value: string;
  onChange: (value: string, isValid: boolean) => void;
  readOnly?: boolean;
  height?: string | number;
  showValidation?: boolean;
  className?: string;
}

function syntax(text: string) {
  if (!text.trim()) return "empty";
  try {
    JSON.parse(text);
    return "valid";
  } catch {
    return "invalid";
  }
}

// Only compare already parsed JSON. Keep whitespace inside strings and all
// lexemes (including numeric precision, duplicate keys and escape sequences).
function withoutLayout(text: string): string {
  return text.replace(/"(?:[^"\\]|\\.)*"|[ \t\r\n]+/g, token => token[0] === '"' ? token : "");
}

function formatJson(text: string): string {
  try {
    const formatted = JSON.stringify(JSON.parse(text), null, 2);
    return withoutLayout(formatted) === withoutLayout(text) ? formatted : text;
  } catch {
    return text;
  }
}

export function JsonEditor({
  value,
  onChange,
  readOnly = false,
  height = 300,
  showValidation = true,
  className = "",
}: JsonEditorProps) {
  const [localValue, setLocalValue] = useState(value);
  useEffect(() => {
    setLocalValue(value);
  }, [value]);
  const statusId = useId();
  const en = useBpmLocale() === "en";
  const state = syntax(localValue);
  const valid = state === "valid";
  const message = {
    empty: en ? "Enter a JSON value." : "Saisissez une valeur JSON.",
    invalid: en ? "Invalid JSON. Check the syntax." : "JSON invalide. Vérifiez la syntaxe.",
    valid: en ? "Valid JSON" : "JSON valide",
  }[state];
  const h = typeof height === "number" ? `${height}px` : height;

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const v = e.target.value;
      setLocalValue(v);
      onChange(v, syntax(v) === "valid");
    },
    [onChange]
  );

  const handleBlur = useCallback(() => {
    const formatted = formatJson(localValue);
    if (formatted !== localValue) {
      setLocalValue(formatted);
      onChange(formatted, true);
    }
  }, [localValue, onChange]);

  if (readOnly) {
    return (
      <div
        className={className ? `bpm-json-editor ${className}`.trim() : "bpm-json-editor"}
        style={{ height: h }}
      >
        <CodeBlock code={value} language="json" />
      </div>
    );
  }

  return (
    <div
      className={className ? `bpm-json-editor ${className}`.trim() : "bpm-json-editor"}
      style={{ display: "flex", flexDirection: "column", gap: 8 }}
    >
      <textarea aria-label="JSON"
        aria-invalid={!valid}
        aria-describedby={showValidation ? statusId : undefined}
        value={localValue}
        onChange={handleChange}
        onBlur={handleBlur}
        spellCheck={false}
        style={{
          width: "100%",
          height: h,
          padding: 12,
          border: `1px solid ${valid ? "var(--bpm-border)" : "var(--bpm-error)"}`,
          borderRadius: "var(--bpm-radius-sm)",
          fontFamily: "ui-monospace, monospace",
          fontSize: "var(--bpm-font-size-base)",
          lineHeight: 1.5,
          color: "var(--bpm-text-primary)",
          background: "var(--bpm-bg-primary)",
          resize: "vertical",
          boxSizing: "border-box",
        }}
      />
      {showValidation && (
        <div id={statusId} role="status"
          style={{
            fontSize: "var(--bpm-font-size-sm)",
            color: valid ? "var(--bpm-success)" : "var(--bpm-error)",
          }}
        >
          {message}
        </div>
      )}
    </div>
  );
}
