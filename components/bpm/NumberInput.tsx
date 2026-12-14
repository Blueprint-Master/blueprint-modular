"use client";

import React, { useState } from "react";

/**
 * @component bpm.numberInput
 * @description Champ de saisie numérique avec validation min/max et formatage au blur.
 * @example
 * bpm.numberInput({ label: "Quantité", value: 10, onChange: setQty, min: 0, max: 100, step: 1 })
 *
 * @param {object} props
 * @param {string} [props.label] - Label affiché au-dessus. Optionnel.
 * @param {number|null} [props.value] - Valeur contrôlée. Optionnel.
 * @param {function} [props.onChange] - Callback (number | null). Optionnel.
 * @param {number|null} [props.min] - Valeur minimale autorisée. Optionnel.
 * @param {number|null} [props.max] - Valeur maximale autorisée. Optionnel.
 * @param {number} [props.step=1] - Pas d'incrémentation. Optionnel.
 * @param {boolean} [props.disabled=false] - Désactive le champ. Optionnel.
 * @param {string} [props.help] - Texte d'aide au survol. Optionnel.
 * @param {string} [props.placeholder=""] - Placeholder. Optionnel.
 * @param {string|null} [props.error=null] - Message d'erreur du champ : contour rouge + message sous le champ. Optionnel.
 *
 * @parent bpm.modal, bpm.panel
 * @associated bpm.input, bpm.slider
 * @forbidden Valeur non numérique — utiliser bpm.input
 */
export interface NumberInputProps {
  label?: string;
  value?: number | null;
  onChange?: (value: number | null) => void;
  min?: number | null;
  max?: number | null;
  step?: number;
  disabled?: boolean;
  help?: string | null;
  placeholder?: string;
  /** Message d'erreur du CHAMP : contour rouge + message sous le champ (role=alert, aria-invalid). Additif : défaut null = rendu inchangé. */
  error?: string | null;
}

export function NumberInput({
  label,
  value,
  onChange,
  min = null,
  max = null,
  step = 1,
  disabled = false,
  help = null,
  placeholder = "",
  error = null,
}: NumberInputProps) {
  const id = React.useId();
  // Keep the text being edited (including "1." or "-") when the parent
  // echoes the parsed value. An external update replaces the draft immediately.
  const [draft, setDraft] = useState(() => ({
    prop: value,
    sent: undefined as number | null | undefined,
    text: value != null && Number.isFinite(value) ? String(value) : "",
  }));
  if (!Object.is(draft.prop, value)) {
    const echo = value === undefined || Object.is(value, draft.sent);
    setDraft({
      prop: value,
      sent: undefined,
      text: echo ? draft.text : value != null && Number.isFinite(value) ? String(value) : "",
    });
  }
  const displayString = draft.text;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value.replace(/−/g, "-").replace(",", ".");
    const allowed = /^[-+]?(\d*\.?\d*|\.\d*)(e[-+]?\d*)?$/i;
    if (v !== "" && !allowed.test(v)) return;
    const num = v.trim() && Number.isFinite(Number(v)) ? Number(v) : null;
    setDraft({prop:value, sent:num, text:v});
    if (onChange && !disabled) onChange(num);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    /* Le blur RESTAURE l'état du champ, il ne le remet pas à neuf : sans cette
       branche, quitter un champ en erreur en effacerait le contour rouge alors
       que l'erreur, elle, reste affichée dessous. */
    e.target.style.borderColor = error ? "var(--bpm-error, #dc2626)" : "var(--bpm-border)";
    e.target.style.boxShadow = "none";
    let val: number | null = displayString && Number.isFinite(Number(displayString)) ? Number(displayString) : null;
    if (val != null && !Number.isNaN(val)) {
      if (min != null && val < min) val = min;
      if (max != null && val > max) val = max;
    }
    const normalized = val != null ? String(val) : "";
    setDraft({prop:value, sent:val, text:normalized});
    if (onChange && !disabled) onChange(val);
  };

  return (
    <div className="bpm-number-input-container">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium mb-1" style={{ color: "var(--bpm-text-primary)" }}>
          {label}
          {help && <span aria-hidden="true" className="ml-1 opacity-70" title={help}>ⓘ</span>}
        </label>
      )}
      <input id={id}
        aria-describedby={[help && id+"-help",error && id+"-error"].filter(Boolean).join(" ") || undefined}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        className="bpm-number-input w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
        style={{ borderColor: error ? "var(--bpm-error, #dc2626)" : "var(--bpm-border)", background: "var(--bpm-bg-primary)", color: "var(--bpm-text-primary)", minHeight: 40, boxSizing: "border-box" }}
        value={displayString}
        aria-invalid={error ? true : undefined}
        onChange={handleChange}
        onFocus={(e) => {
          e.target.style.outline = "none";
          e.target.style.borderColor = "var(--bpm-accent)";
          e.target.style.boxShadow = "var(--bpm-focus-ring)";
        }}
        onBlur={handleBlur}
        disabled={disabled}
        placeholder={placeholder}
      />
      {help && <span hidden id={id+"-help"}>{help}</span>}
      {error && (
        <p id={id+"-error"}
          role="alert"
          className="bpm-number-input-error mt-1 text-sm"
          style={{ color: "var(--bpm-error, #dc2626)", fontSize: "var(--bpm-font-size-sm)" }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
