"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.swatchPicker
 * @description Sélectionner une teinte nommée dans un nuancier fermé, au clavier ou au toucher.
 * @example
 * bpm.swatchPicker({label:"Encre",options:[{label:"Nuit",hex:"#153758"}],value:"#153758",onChange:()=>{}})
 * @associated bpm.colorPicker
 */
export interface SwatchPickerProps {
  label: string;
  options: { label: string; hex: string }[];
  value: string;
  onChange: (hex: string) => void;
  disabled?: boolean;
}

export function SwatchPicker(p: SwatchPickerProps) {
  const en = useBpmLocale() === "en";

  const name = React.useId(),
    seen = new Set<string>();
  const options = p.options.filter((x) => {
    const key = x.hex.toLowerCase();
    if (!x.label.trim() || !/^#[a-f0-9]{6}$/.test(key) || seen.has(key))
      return false;
    seen.add(key);
    return true;
  });
  return (
    <fieldset className="bpm-portable" disabled={p.disabled}>
      <legend>{p.label}</legend>
      {options.length ? (
        options.map((x) => (
          <label key={x.hex} className="bpm-segment">
            <input
              type="radio"
              name={name}
              checked={x.hex.toLowerCase() === p.value.toLowerCase()}
              onChange={() => p.onChange(x.hex)}
            />
            <span
              className="bpm-swatch"
              aria-hidden="true"
              style={{ backgroundColor: x.hex }}
            />
            {x.label}
          </label>
        ))
      ) : (
        <span role="status">
          {en ? "No colour available" : "Aucune couleur disponible"}
        </span>
      )}
    </fieldset>
  );
}
