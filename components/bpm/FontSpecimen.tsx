"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.fontSpecimen
 * @description Comparer une phrase dans les rôles titre, texte et chiffres de la charte active.
 * @example
 * bpm.fontSpecimen({sample:"Équinoxe",numbers:"17:42"})
 * @associated bpm.title
 */
export interface FontSpecimenProps {
  sample: string;
  numbers?: string;
  size?: number;
}

export function FontSpecimen(p: FontSpecimenProps) {
  const en = useBpmLocale() === "en";

  const scale = Number.isFinite(p.size)
    ? Math.min(96, Math.max(16, p.size!))
    : 32;
  return (
    <figure
      className="bpm-portable bpm-specimen"
      aria-label={en ? "Type specimen" : "Épreuve typographique"}
    >
      <figcaption>
        {en ? "Heading, body, numbers" : "Titre, texte, chiffres"}
      </figcaption>
      <div
        style={{
          fontFamily: "var(--bpm-font-family-heading,inherit)",
          fontSize: scale / 16 + "rem",
        }}
      >
        {p.sample}
      </div>
      <div style={{ fontFamily: "var(--bpm-font-family,inherit)" }}>
        {p.sample}
      </div>
      <div
        style={{
          fontFamily: "var(--bpm-font-family-numbers,inherit)",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {p.numbers ?? "0123456789"}
      </div>
    </figure>
  );
}
