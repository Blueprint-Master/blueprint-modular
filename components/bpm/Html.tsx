"use client";

import React from "react";
import { sanitizeLocalHtml } from "./sanitizeLocalHtml";

/**
 * @component bpm.html
 * @description Affiche un sous-ensemble HTML local et inactif. Les attributs, URLs, formulaires, scripts et contenus embarqués sont supprimés.
 * @example
 * bpm.html({ html: "<p>Contenu <strong>HTML</strong></p>" })
 *
 * @param {object} props
 * @param {string} props.html - Contenu HTML brut à afficher. Obligatoire.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 * @param {React.CSSProperties} [props.style={}] - Styles inline additionnels. Optionnel.
 * @parent bpm.card, bpm.container
 * @associated bpm.markdown
 * @forbidden Scripts, styles, attributs, URLs, formulaires et contenus embarqués
 */
export interface HtmlProps {
  /** HTML brut à afficher (équivalent st.html). À n'utiliser qu'avec du contenu de confiance ou sanitized. */
  html: string;
  className?: string;
  style?: React.CSSProperties;
}

export function Html({ html, className = "", style = {} }: HtmlProps) {
  const safeHtml = sanitizeLocalHtml(html);
  return (
    <div
      className={"bpm-html " + className}
      style={{ color: "var(--bpm-text-primary)", ...style }}
      dangerouslySetInnerHTML={{ __html: safeHtml }}
    />
  );
}
