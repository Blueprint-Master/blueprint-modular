"use client";

import React, { useState, useRef } from "react";
import { usePicker } from "./dialog-layer";
import { useBpmLocale } from "./i18n";

const STRINGS = {
  fr: {
    weekdays: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
    months: [
      "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
      "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
    ],
    prevMonth: "Mois précédent",
    nextMonth: "Mois suivant",
  },
  en: {
    weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    months: [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ],
    prevMonth: "Previous month",
    nextMonth: "Next month",
  },
} as const;

function toYMD(d: Date): string {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

export interface DatePickerPopoverProps {
  anchorRef: React.RefObject<HTMLElement | null>;
  value: Date | null;
  min?: Date | null;
  max?: Date | null;
  onSelect: (date: Date) => void;
  onClose: () => void;
}

/**
 * @component bpm.datePickerPopover
 * @description Calendrier popover pour sélection de date avec navigation mois/année et contraintes min/max.
 * @example
 * bpm.datePickerPopover({ anchorRef: ref, value: new Date(), onSelect: setDate, onClose: close })
 *
 * @param {object} props
 * @param {React.RefObject} props.anchorRef - Référence de l'élément déclencheur pour le positionnement. Obligatoire.
 * @param {Date|null} props.value - Date actuellement sélectionnée. Obligatoire.
 * @param {Date|null} [props.min] - Date minimale sélectionnable. Optionnel.
 * @param {Date|null} [props.max] - Date maximale sélectionnable. Optionnel.
 * @param {function} props.onSelect - Callback appelé avec la date choisie. Obligatoire.
 * @param {function} props.onClose - Callback de fermeture. Obligatoire.
 *
 * @associated bpm.dateInput, bpm.dateRangePicker
 */
export function DatePickerPopover({ anchorRef, value, min, max, onSelect, onClose }: DatePickerPopoverProps) {
  const bpmLocale = useBpmLocale();
  const t = STRINGS[bpmLocale];
  const [viewMonth, setViewMonth] = useState(() => {
    const d = value ? new Date(value) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const popoverRef = useRef<HTMLDivElement>(null);

  const renderPicker = usePicker(anchorRef, popoverRef, onClose);

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const first = new Date(year, month, 1);
  const firstDay = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const valueYMD = value ? toYMD(value) : null;
  const minYMD = min ? toYMD(min) : null;
  const maxYMD = max ? toYMD(max) : null;

  const cells: { date: Date; ymd: string; isCurrent: boolean; disabled: boolean }[] = [];
  for (let i = 0; i < firstDay; i++) {
    const d = prevMonthDays - firstDay + 1 + i;
    const date = new Date(year, month - 1, d);
    const ymd = toYMD(date);
    const disabled = !!(minYMD && ymd < minYMD) || !!(maxYMD && ymd > maxYMD);
    cells.push({ date, ymd, isCurrent: false, disabled });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const ymd = toYMD(date);
    const disabled = !!(minYMD && ymd < minYMD) || !!(maxYMD && ymd > maxYMD);
    cells.push({ date, ymd, isCurrent: true, disabled });
  }
  const rest = 42 - cells.length;
  for (let i = 0; i < rest; i++) {
    const date = new Date(year, month + 1, i + 1);
    const ymd = toYMD(date);
    const disabled = !!(minYMD && ymd < minYMD) || !!(maxYMD && ymd > maxYMD);
    cells.push({ date, ymd, isCurrent: false, disabled });
  }

  const prevMonth = () => setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
  const nextMonth = () => setViewMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));

  const content = (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={bpmLocale === "fr" ? "Calendrier" : "Calendar"}
      data-bpm-popup=""
      className="bpm-date-picker-popover"
      style={{
        position: "fixed",
        zIndex: 10003,
        background: "var(--bpm-bg-primary)",
        border: "1px solid var(--bpm-border)",
        borderRadius: "var(--bpm-radius)",
        boxShadow: "var(--bpm-shadow)",
        padding: 12,
        minWidth: "min(280px, calc(100vw - 16px))",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <button
          type="button"
          onClick={prevMonth}
          aria-label={t.prevMonth}
          style={{
            padding: "4px 8px",
            border: "none",
            background: "transparent",
            color: "var(--bpm-text)",
            cursor: "pointer",
            borderRadius: "var(--bpm-radius-sm)",
          }}
        >
          ‹
        </button>
        <span style={{ fontSize: 14, fontWeight: 600, color: "var(--bpm-text)" }}>
          {t.months[month]} {year}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          aria-label={t.nextMonth}
          style={{
            padding: "4px 8px",
            border: "none",
            background: "transparent",
            color: "var(--bpm-text)",
            cursor: "pointer",
            borderRadius: "var(--bpm-radius-sm)",
          }}
        >
          ›
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, textAlign: "center" }}>
        {t.weekdays.map((w) => (
          <div key={w} style={{ fontSize: 11, fontWeight: 600, color: "var(--bpm-text-muted)", padding: "4px 0" }}>
            {w}
          </div>
        ))}
        {cells.map(({ date, ymd, isCurrent, disabled }) => {
          const selected = valueYMD === ymd;
          return (
            <button
              key={ymd}
              type="button"
              disabled={disabled}
              onClick={() => !disabled && onSelect(date)}
              style={{
                padding: "6px 0",
                border: "none",
                borderRadius: "var(--bpm-radius-sm)",
                background: selected ? "var(--bpm-accent)" : "transparent",
                color: selected ? "var(--bpm-accent-contrast)" : isCurrent ? "var(--bpm-text)" : "var(--bpm-text-muted)",
                fontSize: 13,
                cursor: disabled ? "not-allowed" : "pointer",
                opacity: disabled ? 0.5 : 1,
              }}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );

  return renderPicker(content);
}
