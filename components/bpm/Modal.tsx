"use client";

import React, { useId } from "react";
import { useDialogLayer } from "./dialog-layer";
import { useBpmLocale } from "./i18n";

const STRINGS = {
  fr: { close: "Fermer", dialog: "Fenêtre" },
  en: { close: "Close", dialog: "Dialog" },
} as const;

const MODAL_PORTAL_ZINDEX = 100000;

export type ModalSize = "small" | "medium" | "large";

/**
 * @component bpm.modal
 * @description Fenêtre modale avec backdrop, fermeture Échap/clic extérieur. Pattern: {isOpen && bpm.modal({...})}
 * @example
 * bpm.modal({ isOpen: true, onClose: () => setOpen(false), title: "Confirmation", children: <p>Contenu</p> })
 *
 * @param {object} props
 * @param {boolean} props.isOpen - Contrôle l'affichage. Obligatoire.
 * @param {function} props.onClose - Callback de fermeture. Obligatoire.
 * @param {React.ReactNode} [props.title] - Titre de la modale. Optionnel.
 * @param {React.ReactNode} props.children - Contenu. Obligatoire.
 * @param {"small"|"medium"|"large"} [props.size="medium"] - Taille (400/600/800px). Optionnel.
 * @param {boolean} [props.showCloseButton=true] - Affiche le bouton fermer. Optionnel.
 *
 * @associated bpm.button, bpm.input, bpm.selectbox, bpm.confirmModal
 * @forbidden bpm.modal (pas d'imbrication)
 */
/** Modal dialog. PATTERN : {isOpen && bpm.modal({ isOpen:true, onClose, title, children })} — TOUJOURS dans return(), jamais après. */
export interface ModalProps {
  /** PARENT: dans le return() de la page — jamais dans un sous-composant. INTERDIT: bpm.modal imbriqué dans un autre bpm.modal. ASSOCIÉ: bpm.button (déclencheur), bpm.input (formulaire), bpm.selectbox. */
  /** Contrôle l'affichage. PATTERN OBLIGATOIRE : {isOpen && bpm.modal({ isOpen:true, ... })} */
  isOpen: boolean;
  /** Callback de fermeture — obligatoire. */
  onClose: () => void;
  title?: React.ReactNode;
  /** Contenu du modal. */
  children: React.ReactNode;
  /** Largeur : small=400px, medium=600px, large=800px. */
  size?: ModalSize;
  showCloseButton?: boolean;
}

const sizeClasses: Record<ModalSize, string> = {
  small: "max-w-[400px] w-full",
  medium: "max-w-[600px] w-full",
  large: "max-w-[800px] w-full",
};

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "medium",
  showCloseButton = true,
}: ModalProps) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  const dialog = useDialogLayer(isOpen, onClose);
  const titleId = useId();
  const hasTitle = typeof title === "string" ? title.trim() !== "" : title != null && typeof title !== "boolean";

  const handleCloseClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dialog.dismiss();
  };

  return dialog.render(
    <div
      className={`bpm-modal-backdrop fixed inset-0 flex items-center justify-center p-4 sm:p-8 transition-opacity ${
        !isOpen ? "opacity-0 invisible pointer-events-none" : ""
      }`}
      style={{
        zIndex: MODAL_PORTAL_ZINDEX,
        display: isOpen ? "flex" : "none",
        position: "fixed", inset: 0, alignItems: "center", justifyContent: "center",
        padding: "max(1rem, env(safe-area-inset-top)) 1rem max(1rem, env(safe-area-inset-bottom))",
        backgroundColor: "var(--bpm-overlay-bg)",
      }}
      onClick={dialog.backdropClick}
    >
      <div
        /* Le rôle n'est porté que fenêtre OUVERTE : le voile reste dans le DOM
           fermé (invisible), et un lecteur d'écran comme un outil de test
           compteraient sinon un dialogue qui n'existe pas. */
        {...dialog.panelProps}
        role={isOpen ? "dialog" : undefined}
        aria-modal={isOpen ? true : undefined}
        aria-labelledby={isOpen && hasTitle ? titleId : undefined}
        aria-label={isOpen && !hasTitle ? t.dialog : undefined}
        className={`bpm-modal flex flex-col max-h-[90vh] overflow-hidden transition-all ${sizeClasses[size]} ${
          !isOpen ? "opacity-0 scale-95 pointer-events-none" : ""
        }`}
        style={{
          zIndex: MODAL_PORTAL_ZINDEX + 1,
          display: "flex", flexDirection: "column", maxHeight: "90vh", width: "100%",
          maxWidth: { small: 400, medium: 600, large: 800 }[size], overflow: "hidden",
          overflowWrap: "anywhere",
          background: "var(--bpm-surface)",
          color: "var(--bpm-text-primary)",
          borderRadius: "var(--bpm-radius)",
          boxShadow: "var(--bpm-shadow)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="bpm-modal-header flex justify-between items-center border-b flex-shrink-0"
          style={{
            padding: "16px 20px",
            background: "var(--bpm-bg-secondary)",
            borderColor: "var(--bpm-border)",
            color: "var(--bpm-text)",
            fontWeight: 600,
            fontSize: "var(--bpm-font-size-lg)",
          }}
        >
          {title != null && (
            <h3 id={titleId} className="bpm-modal-title m-0" style={{ color: "var(--bpm-text)", fontWeight: 600, fontSize: "var(--bpm-font-size-lg)" }}>
              {title}
            </h3>
          )}
          {showCloseButton && (
            <button
              type="button"
              className="bpm-modal-close w-8 h-8 flex items-center justify-center text-2xl leading-none rounded transition-colors hover:opacity-80"
              onClick={handleCloseClick}
              aria-label={t.close}
              style={{ minWidth: 44, minHeight: 44, marginInlineStart: "auto", color: "var(--bpm-text)", background: "transparent", border: "none" }}
            >
              ×
            </button>
          )}
        </div>
        <div
          className="bpm-modal-content p-6 overflow-y-auto overflow-x-visible flex-1 min-h-0"
          style={{ background: "var(--bpm-surface)", color: "var(--bpm-text-primary)", overflowY: "auto", overscrollBehavior: "contain", minHeight: 0 }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
