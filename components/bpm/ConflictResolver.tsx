"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.conflictResolver
 * @description Présenter deux versions concurrentes et confirmer un choix explicite sans option présélectionnée.
 * @example
 * bpm.conflictResolver({revision:"a1",local:"12",remote:"14",onResolve:()=>{}})
 * @associated bpm.diffViewer
 */
export interface ConflictResolverProps {
  revision: string;
  local: string;
  remote: string;
  onResolve: (choice: "local" | "remote" | "both", revision: string) => void;
  pending?: boolean;
}

export function ConflictResolver(p: ConflictResolverProps) {
  const en = useBpmLocale() === "en";

  const name = React.useId();
  type Choice = "local" | "remote" | "both";
  const [pick, set] = React.useState<{ key: string; choice: Choice } | null>(
    null,
  );
  const key = JSON.stringify([p.revision, p.local, p.remote]);
  const selected = pick?.key === key ? pick.choice : null;
  return (
    <fieldset className="bpm-portable" disabled={p.pending}>
      <legend>
        {en ? "Which version should be kept?" : "Quelle version conserver ?"}
      </legend>
      {(["local", "remote", "both"] as const).map((x) => (
        <label key={x} className="bpm-segment">
          <input
            type="radio"
            name={name}
            checked={selected === x}
            onChange={() => set({ key, choice: x })}
          />
          {x === "both"
            ? en
              ? "Keep both"
              : "Les deux"
            : x === "local"
              ? (en ? "Device · " : "Appareil · ") + p.local
              : (en ? "Server · " : "Serveur · ") + p.remote}
        </label>
      ))}
      <button
        type="button"
        disabled={!selected}
        onClick={() => {
          if (selected) {
            set(null);
            p.onResolve(selected, p.revision);
          }
        }}
      >
        {en ? "Confirm" : "Confirmer"}
      </button>
    </fieldset>
  );
}
