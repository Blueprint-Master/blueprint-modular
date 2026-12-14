"use client";

import React, { useRef } from "react";
import { useBpmLocale } from "./i18n";
import { usePicker } from "./dialog-layer";

/**
 * @component bpm.timePickerPopover
 * @description Popover de sélection heures/minutes utilisé par TimeInput.
 * @example
 * // Usage interne via bpm.timeInput
 *
 * @param {object} props
 * @param {React.RefObject<HTMLElement>} props.anchorRef - Référence à l'élément ancre. Obligatoire.
 * @param {Date|null} props.value - Heure actuelle. Obligatoire.
 * @param {function} props.onSelect - Callback (hours, minutes). Obligatoire.
 * @param {function} props.onClose - Callback à la fermeture. Obligatoire.
 *
 * @parent bpm.timeInput
 */
export interface TimePickerPopoverProps {
  anchorRef: React.RefObject<HTMLElement | null>;
  value: Date | null;
  onSelect: (hours: number, minutes: number) => void;
  onClose: () => void;
}

export function TimePickerPopover({ anchorRef, value, onSelect, onClose }: TimePickerPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const bpmLocale = useBpmLocale();
  const hours = value ? value.getHours() : 0;
  const minutes = value ? value.getMinutes() : 0;

  const renderPicker = usePicker(anchorRef, popoverRef, onClose);

  const listStyle = (selected: boolean): React.CSSProperties => ({
    padding: "6px 12px",
    border: "none",
    borderRadius: "var(--bpm-radius-sm)",
    background: selected ? "var(--bpm-accent)" : "transparent",
    color: selected ? "var(--bpm-accent-contrast)" : "var(--bpm-text)",
    fontSize: 13,
    cursor: "pointer",
    textAlign: "center",
    listStyle: "none",
  });

  const content = (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={bpmLocale === "fr" ? "Heure" : "Time"}
      data-bpm-popup=""
      className="bpm-time-picker-popover"
      style={{
        position: "fixed",
        zIndex: 10003,
        background: "var(--bpm-bg-primary)",
        border: "1px solid var(--bpm-border)",
        borderRadius: "var(--bpm-radius)",
        boxShadow: "var(--bpm-shadow)",
        padding: 8,
        display: "flex",
        gap: 8,
        maxHeight: 280,
        overflow: "auto",
      }}
    >
      <div style={{ flex: "1 1 0", minWidth: 48 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--bpm-text-muted)", padding: "4px 0", textAlign: "center" }}>
          {bpmLocale === "fr" ? "Heure" : "Hour"}
        </div>
        <ul style={{ margin: 0, padding: 0, maxHeight: 220, overflowY: "auto" }}>
          {Array.from({ length: 24 }, (_, i) => (
            <li key={i}>
              <button
                type="button"
                style={listStyle(hours === i)}
                onClick={() => onSelect(i, minutes)}
              >
                {String(i).padStart(2, "0")}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div style={{ flex: "1 1 0", minWidth: 48 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--bpm-text-muted)", padding: "4px 0", textAlign: "center" }}>
          Min
        </div>
        <ul style={{ margin: 0, padding: 0, maxHeight: 220, overflowY: "auto" }}>
          {Array.from({ length: 60 }, (_, i) => (
            <li key={i}>
              <button
                type="button"
                style={listStyle(minutes === i)}
                onClick={() => onSelect(hours, i)}
              >
                {String(i).padStart(2, "0")}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return renderPicker(content);
}
