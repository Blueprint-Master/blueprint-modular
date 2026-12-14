"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.creationMenu
 * @description Ouvrir un choix de création depuis un bouton plus et rendre le focus à la fermeture.
 * @example
 * bpm.creationMenu({label:"Créer",actions:[{id:"hand",label:"À la main"},{id:"assist",label:"Avec assistance"}],onChoose:()=>{}})
 * @associated bpm.fab
 */
export interface CreationMenuProps {
  label: string;
  actions: { id: string; label: string; disabled?: boolean }[];
  onChoose: (id: string) => void;
  disabled?: boolean;
}

export function CreationMenu(p: CreationMenuProps) {
  const en = useBpmLocale() === "en";

  const dlg = React.useRef<HTMLDialogElement>(null),
    button = React.useRef<HTMLButtonElement>(null),
    id = React.useId();
  function close() {
    dlg.current?.close();
    button.current?.focus();
  }
  const ready = p.actions.filter((a) => a.label.trim() && a.id.trim());
  return (
    <div className="bpm-portable">
      <button
        type="button"
        className="bpm-create-action"
        aria-haspopup="dialog"
        aria-label={p.label}
        disabled={p.disabled || !ready.some((a) => !a.disabled)}
        ref={button}
        onClick={() => dlg.current?.showModal()}
      >
        +
      </button>
      <dialog
        ref={dlg}
        aria-labelledby={id}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        <strong id={id}>{p.label}</strong>
        {ready.map((a) => (
          <button
            type="button"
            key={a.id}
            disabled={a.disabled || p.disabled}
            onClick={() => {
              close();
              p.onChoose(a.id);
            }}
          >
            {a.label}
          </button>
        ))}
        <button type="button" onClick={close}>
          {en ? "Cancel" : "Annuler"}
        </button>
      </dialog>
    </div>
  );
}
