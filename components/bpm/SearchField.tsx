"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.searchField
 * @description Filtrer une liste avec une requête effaçable, sans perdre le focus.
 * @example
 * bpm.searchField({label:"Rechercher", value:"", onChange: () => {}})
 * @associated bpm.table
 */
export interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  results?: number;
}

export function SearchField(p: SearchFieldProps) {
  const en = useBpmLocale() === "en";

  const ref = React.useRef<HTMLInputElement>(null);
  const clear = () => {
    p.onChange("");
    ref.current?.focus();
  };
  return (
    <div className="bpm-portable">
      <label>
        {p.label}
        <input
          ref={ref}
          type="search"
          value={p.value}
          disabled={p.disabled}
          onChange={(e) => p.onChange(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && p.value && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.stopPropagation();
              clear();
            }
          }}
        />
      </label>
      {p.value && (
        <button type="button" disabled={p.disabled} onClick={clear}>
          {en ? "Clear" : "Effacer"}
        </button>
      )}
      {p.results != null && (
        <span role="status">
          {p.results} {en ? "result" : "résultat"}
          {p.results === 1 ? "" : "s"}
        </span>
      )}
    </div>
  );
}
