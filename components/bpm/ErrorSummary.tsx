"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.errorSummary
 * @description Regrouper les erreurs de saisie et rejoindre le champ à corriger.
 * @example
 * bpm.errorSummary({issues:[{id:"mail",message:"Adresse requise"}],onFocusField:()=>{}})
 * @associated bpm.input
 */
export interface ErrorSummaryProps {
  issues: { id: string; message: string }[];
  onFocusField: (id: string) => void;
}

export function ErrorSummary(p: ErrorSummaryProps) {
  const en = useBpmLocale() === "en";

  if (!p.issues.length) return null;
  return (
    <section className="bpm-portable">
      <strong role="alert">
        {en ? "Check these fields" : "Champs à vérifier"} ({p.issues.length})
      </strong>
      {p.issues.map(({ id, message }, j) => (
        <button type="button" key={id + j} onClick={() => p.onFocusField(id)}>
          {message}
        </button>
      ))}
    </section>
  );
}
