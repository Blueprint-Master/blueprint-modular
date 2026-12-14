"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.copyField
 * @description Copier une valeur et confirmer uniquement après succès de l’adaptateur de presse-papiers.
 * @example
 * bpm.copyField({label:"Référence",value:"RC-01",copy:async()=>{}})
 * @associated bpm.labelValue
 */
export interface CopyFieldProps {
  label: string;
  value: string;
  copy: (value: string) => Promise<void>;
  disabled?: boolean;
}

export function CopyField(p: CopyFieldProps) {
  const en = useBpmLocale() === "en";

  const [state, set] = React.useState({ text: "", status: "" });
  const pending = state.status === "busy";
  async function copy() {
    if (pending) return;
    const text = p.value;
    set({ text, status: "busy" });
    try {
      await p.copy(text);
      set({ text, status: "ok" });
    } catch {
      set({ text, status: "error" });
    }
  }
  const show = state.text === p.value ? state.status : "";
  return (
    <div className="bpm-portable">
      <span>{p.label}</span>
      <code>{p.value}</code>
      <button
        type="button"
        disabled={pending || p.disabled || !p.value}
        onClick={copy}
      >
        {en ? "Copy" : "Copier"}
      </button>
      <span role="status">
        {show === "ok"
          ? en
            ? "Copied"
            : "Copié"
          : show === "error"
            ? en
              ? "Select the text to copy it manually"
              : "Sélectionnez le texte pour le copier manuellement"
            : pending
              ? "…"
              : ""}
      </span>
    </div>
  );
}
