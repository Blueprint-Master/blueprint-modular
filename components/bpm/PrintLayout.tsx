"use client";

import React, { useId, useMemo } from "react";

/**
 * @component bpm.printLayout
 * @description Mise en page optimisée pour l'impression A4 avec en-tête, pied de page et marges personnalisables.
 * @example
 * bpm.printLayout({ children: <Content />, orientation: "portrait", header: <Logo />, footer: "Page 1", marginsMm: { top: 20 } })
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Contenu principal. Obligatoire.
 * @param {"portrait"|"landscape"} [props.orientation="portrait"] - Orientation de la page. Optionnel.
 * @param {React.ReactNode} [props.header] - En-tête affiché en haut. Optionnel.
 * @param {React.ReactNode} [props.footer] - Pied de page. Optionnel.
 * @param {PrintLayoutMarginsMm} [props.marginsMm] - Marges en mm (top, right, bottom, left). Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.invoiceTemplate, bpm.reportPage
 */
export interface PrintLayoutMarginsMm {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

/**
 * @component bpm.printLayout
 * @description Mise en page optimisée pour l'impression.
 */
export interface PrintLayoutProps {
  children: React.ReactNode;
  orientation?: "portrait" | "landscape";
  header?: React.ReactNode;
  footer?: React.ReactNode;
  marginsMm?: PrintLayoutMarginsMm;
  /** In an existing document, constrain page rules to this block and avoid a nested main. */
  embedded?: boolean;
  className?: string;
}

/**
 * Mise en page écran + règles @page / @media print (marges mm, orientation).
 */
export function PrintLayout({
  children,
  orientation = "portrait",
  header,
  footer,
  marginsMm,
  embedded = false,
  className = "",
}: PrintLayoutProps) {
  const uid = useId().replace(/:/g, "");
  const rootClass = `bpm-print-${uid.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const Content = embedded ? "div" : "main";

  const marginCss = useMemo(() => {
    const m = marginsMm ?? {};
    const t = m.top ?? 14;
    const r = m.right ?? 12;
    const b = m.bottom ?? 14;
    const l = m.left ?? 12;
    return `${t}mm ${r}mm ${b}mm ${l}mm`;
  }, [marginsMm]);

  const size = orientation === "landscape" ? "A4 landscape" : "A4 portrait";

  return (
    <div className={`${rootClass} ${className}`.trim()} style={{ color: "var(--bpm-text-primary)" }}>
      <style>{`
        @media print {
          @page ${embedded ? rootClass : ""} {
            size: ${size};
            margin: ${marginCss};
          }
          .${rootClass} {
            ${embedded ? `page: ${rootClass};` : ""}
            background: var(--bpm-surface) !important;
            color: var(--bpm-text-primary) !important;
          }
          .${rootClass} .bpm-print-header-block,
          .${rootClass} .bpm-print-footer-block {
            display: block !important;
          }
        }
        .${rootClass} .bpm-print-header-block {
          padding-bottom: 12px;
          margin-bottom: 16px;
          border-bottom: 1px solid var(--bpm-border);
        }
        .${rootClass} .bpm-print-footer-block {
          padding-top: 12px;
          margin-top: 24px;
          border-top: 1px solid var(--bpm-border);
          font-size: 11px;
          color: var(--bpm-text-secondary);
        }
      `}</style>
      {header ? <header className="bpm-print-header-block">{header}</header> : null}
      <Content>{children}</Content>
      {footer ? <footer className="bpm-print-footer-block">{footer}</footer> : null}
    </div>
  );
}
