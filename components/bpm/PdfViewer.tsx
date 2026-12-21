"use client";

import React from "react";

/**
 * @component bpm.pdfViewer
 * @description Visionneuse PDF isolée en iframe. Préférer un data:application/pdf local contrôlé par l’application.
 * @example
 * bpm.pdfViewer({ src: pdfLocal, title: "Rapport annuel", height: 600 })
 *
 * @param {object} props
 * @param {string} props.src - Source du PDF, idéalement data:application/pdf locale. Obligatoire.
 * @param {string} [props.title="PDF"] - Titre pour l'accessibilité. Optionnel.
 * @param {number|string} [props.width="100%"] - Largeur. Optionnel.
 * @param {number|string} [props.height="600px"] - Hauteur. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.filePreview, bpm.fileUploader
 * @parent bpm.card, bpm.modal, bpm.drawer
 * @forbidden Ne pas prétendre télécharger, analyser, indexer, OCRiser ou valider le document
 */
export interface PdfViewerProps {
  src: string;
  title?: string;
  width?: number | string;
  height?: number | string;
  className?: string;
}

export function PdfViewer({ src, title, width = "100%", height = "600px", className = "" }: PdfViewerProps) {
  const w = typeof width === "number" ? `${width}px` : width;
  const h = typeof height === "number" ? `${height}px` : height;

  return (
    <iframe
      src={src}
      title={title ?? "PDF"}
      sandbox=""
      referrerPolicy="no-referrer"
      loading="lazy"
      className={`bpm-pdf-viewer border-0 rounded-lg ${className}`.trim()}
      style={{
        width: w,
        height: h,
        background: "var(--bpm-bg-secondary)",
      }}
    />
  );
}
