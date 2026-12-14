"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.passwordField
 * @description Saisir un mot de passe avec affichage temporaire et masquage à la sortie du groupe.
 * @example
 * bpm.passwordField({label:"Mot de passe",name:"password"})
 * @associated bpm.input
 */
export interface PasswordFieldProps {
  label: string;
  name: string;
  newPassword?: boolean;
  disabled?: boolean;
  required?: boolean;
  onChange?: (text: string) => void;
}

export function PasswordField(p: PasswordFieldProps) {
  const en = useBpmLocale() === "en";

  const [visible, show] = React.useState(false);
  const reveal = visible && !p.disabled;
  return (
    <div
      className="bpm-portable"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          show(false);
      }}
      onKeyDown={(e) => {
        if (reveal && e.key === "Escape") {
          e.stopPropagation();
          show(false);
        }
      }}
    >
      <label>
        {p.label}
        <input
          type={reveal ? "text" : "password"}
          name={p.name}
          autoComplete={p.newPassword ? "new-password" : "current-password"}
          required={p.required}
          disabled={p.disabled}
          onChange={(e) => p.onChange?.(e.currentTarget.value)}
        />
      </label>
      <button type="button" disabled={p.disabled} onClick={() => show(!reveal)}>
        {reveal ? (en ? "Hide" : "Masquer") : en ? "Show" : "Afficher"}
      </button>
    </div>
  );
}
