"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.segmentedControl
 * @description Choisir une valeur exclusive parmi quelques options visibles.
 * @example
 * bpm.segmentedControl({label:"Durée", options:["Jour","Mois"], value:"Jour",onChange:()=>{}})
 * @associated bpm.radioGroup
 */
export interface SegmentedControlProps {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function SegmentedControl(p: SegmentedControlProps) {
  const en = useBpmLocale() === "en";

  const name = React.useId();
  return (
    <fieldset className="bpm-portable" disabled={p.disabled}>
      <legend>{p.label}</legend>
      {Array.from(new Set(p.options.filter((s) => s.trim()))).map((x) => (
        <label key={x} className="bpm-segment">
          <input
            type="radio"
            name={name}
            checked={p.value === x}
            onChange={() => p.onChange(x)}
          />
          {x}
        </label>
      ))}
      {!p.options.some((x) => x.trim()) && (
        <span>{en ? "No options" : "Aucun choix"}</span>
      )}
    </fieldset>
  );
}
