"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.undoNotice
 * @description Confirmer une modification réversible et proposer son annulation explicite.
 * @example
 * bpm.undoNotice({message:"Note archivée",onUndo:()=>{},onDismiss:()=>{}})
 * @associated bpm.toast
 */
export interface UndoNoticeProps {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
  pending?: boolean;
}

export function UndoNotice(p: UndoNoticeProps) {
  const en = useBpmLocale() === "en";

  return (
    <aside className="bpm-portable" aria-busy={p.pending}>
      <span role="status">{p.message}</span>
      <button type="button" onClick={p.onUndo} disabled={p.pending}>
        {en ? "Undo" : "Annuler"}
      </button>
      <button type="button" disabled={p.pending} onClick={p.onDismiss}>
        {en ? "Dismiss" : "Fermer"}
      </button>
    </aside>
  );
}
