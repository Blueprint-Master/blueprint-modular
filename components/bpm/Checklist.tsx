"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.checklist
 * @description Cocher plusieurs tâches indépendantes et suivre le nombre de tâches terminées.
 * @example
 * bpm.checklist({label:"Départ",items:[{id:"a",label:"Passeport"}],checked:[],onChange:()=>{}})
 * @associated bpm.checkbox
 */
export interface ChecklistProps {
  label: string;
  items: { id: string; label: string; disabled?: boolean }[];
  checked: string[];
  onChange: (ids: string[]) => void;
}

export function Checklist(p: ChecklistProps) {
  const en = useBpmLocale() === "en";

  const seen = new Set<string>();
  const items = p.items.filter((x) => {
    if (!x.id.trim() || !x.label.trim() || seen.has(x.id)) return false;
    seen.add(x.id);
    return true;
  });
  const done = new Set(p.checked.filter((x) => seen.has(x)));
  return (
    <fieldset className="bpm-portable bpm-checklist">
      <legend>{p.label}</legend>
      {items.map((x) => (
        <label key={x.id} className="bpm-segment">
          <input
            type="checkbox"
            checked={done.has(x.id)}
            disabled={x.disabled}
            onChange={(e) => {
              const next = new Set(done);
              if (e.target.checked) next.add(x.id);
              else next.delete(x.id);
              p.onChange(items.filter((y) => next.has(y.id)).map((y) => y.id));
            }}
          />
          {x.label}
        </label>
      ))}
      <output>
        {items.length
          ? done.size +
            " / " +
            items.length +
            (en ? " completed" : " terminé" + (done.size > 1 ? "s" : ""))
          : en
            ? "No tasks"
            : "Aucune tâche"}
      </output>
    </fieldset>
  );
}
