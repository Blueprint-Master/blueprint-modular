"use client";

import React, { useState, useRef } from "react";
import { DatePickerPopover } from "./DatePickerPopover";
import { useBpmLocale } from "./i18n";

import { asCalendarDate, calendarFieldText, dayOrder } from "./calendar-days";

/**
 * @component bpm.dateRangePicker
 * @description Sélecteur de plage de dates.
 */
export interface DateRangePickerProps {
  label?: string;
  start?: Date | string | null;
  end?: Date | string | null;
  onChange?: (start: Date | null, end: Date | null) => void;
  disabled?: boolean;
  min?: Date | string | null;
  max?: Date | string | null;
}

/**
 * @component bpm.dateRangePicker
 * @description Sélecteur de plage de dates avec deux champs (début/fin) et calendriers popover coordonnés.
 * @example
 * bpm.dateRangePicker({ label: "Période", start: startDate, end: endDate, onChange: (s, e) => setRange(s, e) })
 *
 * @param {object} props
 * @param {string} [props.label] - Libellé du champ. Optionnel.
 * @param {Date|string|null} [props.start] - Date de début. Optionnel.
 * @param {Date|string|null} [props.end] - Date de fin. Optionnel.
 * @param {function} [props.onChange] - Callback (start, end). Optionnel.
 * @param {boolean} [props.disabled=false] - Désactive le sélecteur. Optionnel.
 * @param {Date|string|null} [props.min] - Date minimale. Optionnel.
 * @param {Date|string|null} [props.max] - Date maximale. Optionnel.
 *
 * @parent bpm.filterPanel, bpm.form
 * @associated bpm.dateInput, bpm.datePickerPopover
 * @forbidden Date unique — utiliser bpm.dateInput
 */
export function DateRangePicker(p: DateRangePickerProps) {
  const { label, start, end, onChange, disabled = false, min = null, max = null } = p;
  const locale = useBpmLocale();
  const [openStart, setOpenStart] = useState(false);
  const [openEnd, setOpenEnd] = useState(false);
  const startRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const startVal = asCalendarDate(start);
  const endVal = asCalendarDate(end);
  const minDate = asCalendarDate(min);
  const maxDate = asCalendarDate(max);
  const startMax = endVal && (!maxDate || dayOrder(endVal) < dayOrder(maxDate)) ? endVal : maxDate;
  const endMin = startVal && (!minDate || dayOrder(startVal) > dayOrder(minDate)) ? startVal : minDate;

  const triggerStyle = (open: boolean) => ({
    padding: "8px 12px",
    border: "1px solid var(--bpm-border)",
    borderRadius: "var(--bpm-radius)",
    background: "var(--bpm-bg-primary)",
    color: "var(--bpm-text-primary)",
    fontSize: "var(--bpm-font-size-base)",
    cursor: disabled ? "not-allowed" : "pointer",
    flex: 1,
    minWidth: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    borderColor: open ? "var(--bpm-accent)" : "var(--bpm-border)",
    boxShadow: open ? "0 0 0 2px var(--bpm-accent-soft)" : "none",
  } as React.CSSProperties);

  return (
    <div className="bpm-date-range-picker">
      {label && (
        <label className="block text-sm font-medium mb-1" style={{ color: "var(--bpm-text-primary)" }}>
          {label}
        </label>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <div
          ref={startRef}
          role="button"
          tabIndex={disabled ? -1 : 0}
          onClick={() => !disabled && setOpenStart((o) => !o)}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !disabled) {
              e.preventDefault();
              setOpenStart((o) => !o);
            }
          }}
          style={triggerStyle(openStart)}
        >
          <span style={{ color: startVal ? "var(--bpm-text-primary)" : "var(--bpm-text-muted)" }}>
            {calendarFieldText(startVal, locale)}
          </span>
          <span style={{ color: "var(--bpm-text-muted)", flexShrink: 0 }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z" />
            </svg>
          </span>
        </div>
        <span className="text-sm" style={{ color: "var(--bpm-text-secondary)" }}>
          –
        </span>
        <div
          ref={endRef}
          role="button"
          tabIndex={disabled ? -1 : 0}
          onClick={() => !disabled && setOpenEnd((o) => !o)}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !disabled) {
              e.preventDefault();
              setOpenEnd((o) => !o);
            }
          }}
          style={triggerStyle(openEnd)}
        >
          <span style={{ color: endVal ? "var(--bpm-text-primary)" : "var(--bpm-text-muted)" }}>
            {calendarFieldText(endVal, locale)}
          </span>
          <span style={{ color: "var(--bpm-text-muted)", flexShrink: 0 }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z" />
            </svg>
          </span>
        </div>
      </div>
      {openStart && startRef.current && (
        <DatePickerPopover
          anchorRef={startRef}
          value={startVal}
          min={minDate}
          max={startMax}
          onSelect={(date) => {
            onChange?.(date, endVal);
            setOpenStart(false);
          }}
          onClose={() => setOpenStart(false)}
        />
      )}
      {openEnd && endRef.current && (
        <DatePickerPopover
          anchorRef={endRef}
          value={endVal}
          min={endMin}
          max={maxDate}
          onSelect={(date) => {
            onChange?.(startVal, date);
            setOpenEnd(false);
          }}
          onClose={() => setOpenEnd(false)}
        />
      )}
    </div>
  );
}
