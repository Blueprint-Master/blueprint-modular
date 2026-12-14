"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.tagEditor
 * @description Ajouter et retirer des étiquettes libres en évitant les doublons.
 * @example
 * bpm.tagEditor({label:"Tags",value:["Paris"],onChange:()=>{}})
 * @associated bpm.chip
 */
export interface TagEditorProps {
  label: string;
  value: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
}

export function TagEditor(p: TagEditorProps) {
  const en = useBpmLocale() === "en";

  const [draft, set] = React.useState(""),
    [error, warn] = React.useState(false);
  const id = React.useId(),
    ref = React.useRef<HTMLInputElement>(null);
  const norm = (x: string) =>
    x
      .normalize("NFC")
      .trim()
      .toLocaleLowerCase(en ? "en" : "fr");
  function add() {
    const v = draft.normalize("NFC").trim();
    if (!v || p.disabled) return;
    if (p.value.some((x) => norm(x) === norm(v))) {
      warn(true);
      return;
    }
    p.onChange([...p.value, v]);
    set("");
    warn(false);
    ref.current?.focus();
  }
  return (
    <div className="bpm-portable">
      <label>
        {p.label}
        <input
          ref={ref}
          value={draft}
          disabled={p.disabled}
          aria-invalid={error || undefined}
          aria-describedby={error ? id : undefined}
          onChange={(e) => {
            set(e.currentTarget.value);
            warn(false);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              add();
            }
          }}
        />
      </label>
      <button
        type="button"
        disabled={p.disabled || !draft.trim()}
        onClick={add}
      >
        {en ? "Add" : "Ajouter"}
      </button>
      {p.value.map((x, j) => (
        <button
          type="button"
          disabled={p.disabled}
          key={j}
          aria-label={(en ? "Remove " : "Retirer ") + x}
          onClick={() => {
            p.onChange(p.value.filter((_, k) => k !== j));
            warn(false);
            ref.current?.focus();
          }}
        >
          {x} <span aria-hidden="true">×</span>
        </button>
      ))}
      {error && (
        <span id={id} role="alert">
          {en ? "Tag already added" : "Étiquette déjà ajoutée"}
        </span>
      )}
    </div>
  );
}
