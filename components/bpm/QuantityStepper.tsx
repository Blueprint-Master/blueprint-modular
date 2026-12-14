"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.quantityStepper
 * @description Ajuster une quantité entière bornée par pas avec deux commandes.
 * @example
 * bpm.quantityStepper({label:"Lots",value:2,min:1,max:10,onChange:()=>{}})
 * @associated bpm.numberInput
 */
export interface QuantityStepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function QuantityStepper(p: QuantityStepperProps) {
  const en = useBpmLocale() === "en";

  const step = p.step ?? 1;
  if (
    ![p.value, p.min, p.max, step].every(Number.isSafeInteger) ||
    step <= 0 ||
    p.value < p.min ||
    p.value > p.max
  )
    return (
      <span role="alert">
        {en ? "Invalid range or value" : "Plage ou valeur incorrecte"}
      </span>
    );
  const control = (sign: number) => {
    const v = p.value + step * sign;
    return (
      <button
        type="button"
        aria-label={
          (sign < 0
            ? en
              ? "Decrease "
              : "Diminuer "
            : en
              ? "Increase "
              : "Augmenter ") + p.label
        }
        disabled={p.disabled || v < p.min || v > p.max}
        onClick={() => p.onChange(v)}
      >
        {sign < 0 ? "−" : "+"}
      </button>
    );
  };
  return (
    <div className="bpm-portable" role="group" aria-label={p.label}>
      <span>{p.label}</span>
      {control(-1)}
      <output>{p.value}</output>
      {control(1)}
    </div>
  );
}
