"use client";

import React, { useId } from "react";
import { useDialogLayer } from "./dialog-layer";
import { useBpmLocale } from "./i18n";

export type ConfirmModalVariant = "danger" | "warning" | "info";

/**
 * @component bpm.confirmModal
 * @description Modal de confirmation pour actions destructives (danger, warning, info).
 */
export interface ConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmModalVariant;
  isLoading?: boolean;
}

const VARIANT_STYLES: Record<
  ConfirmModalVariant,
  { buttonBg: string; buttonColor: string; icon: string }
> = {
  danger: { buttonBg: "var(--bpm-error)", buttonColor: "var(--bpm-accent-contrast)", icon: "delete" },
  warning: { buttonBg: "var(--bpm-warning)", buttonColor: "var(--bpm-accent-contrast)", icon: "warning" },
  info: { buttonBg: "var(--bpm-accent)", buttonColor: "var(--bpm-accent-contrast)", icon: "info" },
};

/**
 * @component bpm.confirmModal
 * @description Modale de confirmation pour actions critiques (suppression, validation) avec variantes danger/warning/info.
 * @example
 * bpm.confirmModal({ isOpen: true, title: "Supprimer ?", message: "Cette action est irréversible.", onConfirm: delete, onCancel: close, variant: "danger" })
 *
 * @param {object} props
 * @param {boolean} props.isOpen - État d'ouverture de la modale. Obligatoire.
 * @param {function} props.onConfirm - Callback de confirmation. Obligatoire.
 * @param {function} props.onCancel - Callback d'annulation. Obligatoire.
 * @param {string} props.title - Titre de la modale. Obligatoire.
 * @param {string} props.message - Message explicatif. Obligatoire.
 * @param {string} [props.confirmLabel="Confirmer"] - Texte du bouton confirmer. Optionnel.
 * @param {string} [props.cancelLabel="Annuler"] - Texte du bouton annuler. Optionnel.
 * @param {"danger"|"warning"|"info"} [props.variant="info"] - Style visuel. Optionnel.
 * @param {boolean} [props.isLoading=false] - État de chargement. Optionnel.
 *
 * @associated bpm.modal, bpm.button
 * @parent bpm.page, bpm.card
 * @forbidden Information non bloquante — utiliser bpm.toast
 */
const STRINGS = {
  fr: {
    confirmDefault: "Confirmer",
    cancelDefault: "Annuler",
  },
  en: {
    confirmDefault: "Confirm",
    cancelDefault: "Cancel",
  },
} as const;

export function ConfirmModal({
  isOpen,
  onConfirm,
  onCancel,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = "info",
  isLoading = false,
}: ConfirmModalProps) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  const effConfirmLabel = confirmLabel ?? t.confirmDefault;
  const effCancelLabel = cancelLabel ?? t.cancelDefault;
  const dialog = useDialogLayer(isOpen, onCancel, isLoading);
  const titleId = useId();
  const descriptionId = useId();
  if (!isOpen) return dialog.render(null);

  const styles = VARIANT_STYLES[variant];

  return dialog.render(
    <div
      className="bpm-confirm-modal-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "var(--bpm-overlay-bg)",
      }}
      onClick={dialog.backdropClick}
    >
      <div
        {...dialog.panelProps}
        role="dialog"
        aria-modal="true"
        aria-busy={isLoading}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="bpm-confirm-modal"
        style={{
          background: "var(--bpm-bg-primary)",
          borderRadius: "var(--bpm-radius)",
          boxShadow: "var(--bpm-shadow)",
          maxWidth: 420,
          maxHeight: "90vh", overflowWrap: "anywhere",
          width: "100%",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="bpm-confirm-modal-header"
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--bpm-border)",
            background: "var(--bpm-bg-secondary)",
            fontWeight: 600,
            fontSize: "var(--bpm-font-size-lg)",
            color: "var(--bpm-text)",
          }}
        >
          <h2
            id={titleId}
            style={{
              margin: 0,
              fontSize: "var(--bpm-font-size-lg)",
              fontWeight: 600,
              color: "var(--bpm-text)",
            }}
          >
            {title}
          </h2>
        </div>
        <div
          style={{
            padding: "16px 24px",
            flex: 1, overflowY: "auto", overscrollBehavior: "contain",
          }}
        >
          <p id={descriptionId}
            style={{
              margin: 0,
              fontSize: "var(--bpm-font-size-base)",
              color: "var(--bpm-text-secondary)",
              lineHeight: 1.5,
            }}
          >
            {message}
          </p>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "stretch",
            gap: 12, flexWrap: "wrap",
            padding: "16px 24px",
            borderTop: "1px solid var(--bpm-border)",
            background: "var(--bpm-bg-primary)",
          }}
        >
          <button
            type="button"
            className="bpm-confirm-modal-cancel"
            onClick={dialog.dismiss}
            disabled={isLoading}
            style={{
              flex: "1 1 96px", minHeight: 44,
              padding: "8px 16px",
              border: "1px solid var(--bpm-border)",
              borderRadius: "var(--bpm-radius)",
              background: "transparent",
              color: "var(--bpm-text-primary)",
              fontSize: "var(--bpm-font-size-base)",
              fontWeight: 500,
              cursor: isLoading ? "not-allowed" : "pointer",
              opacity: isLoading ? 0.7 : 1,
            }}
          >
            {effCancelLabel}
          </button>
          <button
            type="button"
            className="bpm-confirm-modal-confirm"
            onClick={onConfirm}
            disabled={isLoading}
            aria-label={isLoading ? effConfirmLabel : undefined}
            style={{
              flex: "1 1 96px", minHeight: 44,
              padding: "8px 16px",
              border: "none",
              borderRadius: "var(--bpm-radius)",
              background: styles.buttonBg,
              color: styles.buttonColor,
              fontSize: "var(--bpm-font-size-base)",
              fontWeight: 600,
              cursor: isLoading ? "not-allowed" : "pointer",
              opacity: isLoading ? 0.8 : 1,
            }}
          >
            {isLoading ? "..." : effConfirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
