import React, { useEffect, useState } from "react";
import { bpm, BpmI18nProvider } from "@blueprint-modular/core/portable";
import { rows, number } from "./engine.js";
function Time({ r }) {
  const [instant, set] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return bpm.worldClock({
    instant,
    cities: r.map(([name, zone = ""]) => ({ name, zone })),
  });
}
export function Portable({ x, p, t }) {
  const r = rows(x.lines || ""),
    names = r.map(([s]) => s),
    label = x.title;
  const [v, set] = useState(null),
    [fields] = useState(() => new Map()),
    items = names.map((label, i) => ({ label, id: String(i) }));
  const note = t(
    "Exemple local · aucun service connecté",
    "Local sample · no connected service",
  );
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  function view() {
    switch (x.type) {
      case "worldClock":
        return <Time r={r} />;
      case "reviewCard":
        return (
          <>
            {bpm.reviewCard({ question: label, answer: x.body, onReview: set })}
            <output>
              {v === null
                ? ""
                : v
                  ? t("Retenu", "Recalled")
                  : t("À revoir", "Review again")}
            </output>
          </>
        );
      case "swatchPicker":
        return bpm.swatchPicker({
          label,
          options: r.map(([label, hex = ""]) => ({ label, hex })),
          value: v ?? r[0]?.[1] ?? "",
          onChange: set,
        });
      case "checklist":
        return bpm.checklist({ label, items, checked: v ?? [], onChange: set });
      case "searchField": {
        const visible = names.filter((s) => clean(s).includes(clean(v || "")));
        return (
          <>
            {bpm.searchField({
              label,
              value: v || "",
              onChange: set,
              results: visible.length,
            })}
            <ul>
              {visible.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </>
        );
      }
      case "segmentedControl":
        return bpm.segmentedControl({
          label,
          options: names,
          value: v ?? names[0] ?? "",
          onChange: set,
        });
      case "tagEditor":
        return bpm.tagEditor({ label, value: v ?? names, onChange: set });
      case "quantityStepper":
        return bpm.quantityStepper({
          label,
          value: v ?? (number(x.value) || 0),
          min: 0,
          max: number(x.reference) || 1,
          onChange: set,
        });
      case "copyField":
        return bpm.copyField({
          label,
          value: x.body,
          copy: async (s) => navigator.clipboard.writeText(s),
        });
      case "passwordField":
        return (
          <>
            <small>
              {t(
                "Démonstration · utilisez un mot de passe fictif",
                "Demo · use a dummy password",
              )}
            </small>
            {bpm.passwordField({
              label,
              name: "sample-" + x.id,
              newPassword: true,
            })}
          </>
        );
      case "errorSummary":
        return (
          <>
            {bpm.errorSummary({
              issues: r.flatMap(([, message], i) =>
                v?.[i]?.trim()
                  ? []
                  : [{ id: String(i), message: message || "" }],
              ),
              onFocusField: (id) => fields.get(Number(id))?.focus(),
            })}
            {names.map((s, i) => (
              <label key={i}>
                {s}
                <input
                  required
                  ref={(el) => {
                    if (el) fields.set(i, el);
                    else fields.delete(i);
                  }}
                  value={v?.[i] || ""}
                  onChange={(e) => set({ ...v, [i]: e.target.value })}
                />
              </label>
            ))}
          </>
        );
      case "undoNotice":
        return !v ? (
          <>
            {label}{" "}
            <button type="button" onClick={() => set("undo")}>
              {t("Supprimer", "Delete")}
            </button>
          </>
        ) : v === "undo" ? (
          bpm.undoNotice({
            message: x.body,
            onUndo: () => set(null),
            onDismiss: () => set("closed"),
          })
        ) : (
          <output>{x.body}</output>
        );
      case "syncStatus":
        return (
          <>
            <small>{note}</small>
            {bpm.syncStatus({ state: x.state ?? "local" })}
          </>
        );
      case "conflictResolver":
        return (
          <>
            <small>{note}</small>
            {v ? (
              <output>
                {v === "both"
                  ? label + " · " + x.body
                  : v === "local"
                    ? label
                    : x.body}
              </output>
            ) : (
              bpm.conflictResolver({
                revision: x.id,
                local: label,
                remote: x.body,
                onResolve: set,
              })
            )}
          </>
        );
      case "creationMenu":
        return (
          <>
            {bpm.creationMenu({
              label,
              actions: items,
              onChoose: (i) => set([...(v || []), names[i]]),
            })}
            {v?.map((s, i) => (
              <label key={i}>
                {s}
                <input placeholder={t("Nom", "Name")} />
              </label>
            ))}
          </>
        );
      case "fontSpecimen":
        return bpm.fontSpecimen({ sample: x.body });
    }
  }
  return (
    <div className="shared">
      <BpmI18nProvider locale={p.lang}>{view()}</BpmI18nProvider>
    </div>
  );
}
