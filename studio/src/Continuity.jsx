import React, { useEffect, useLayoutEffect, useReducer, useRef } from "react";
import { rememberPage, screenLabels } from "./continuity.js";

// Native dialogs already handle Android Back. Use the same platform request
// for custom panels, the preview and the data editor without adding history.
export function useContinuity({
  project, page, panel, full, grid, dismiss, storageKey, snapshot,
  saved, save, blocked, canRemember,
}) {
  const actions = useRef({ dismiss, canRemember });
  const [attempt, retry] = useReducer(value => value + 1, 0);
  useLayoutEffect(() => { actions.current = { dismiss, canRemember }; });
  useLayoutEffect(() => {
    if ((!panel && !full && !grid) || typeof window.CloseWatcher !== "function") return;
    let watch;
    try {
      watch = new window.CloseWatcher();
    } catch {
      // An inactive document can reject construction. Keep manual controls usable.
      return;
    }
    watch.onclose = () => {
      if (!document.querySelector("dialog[open]")) actions.current.dismiss();
      // A watcher closes once. If the user keeps the draft, arm Back again.
      retry();
    };
    return () => watch.destroy();
  }, [panel, full, grid, attempt]);

  useEffect(() => {
    if (blocked || !saved) return;
    function compare() {
      try {
        if (localStorage.getItem(storageKey) !== snapshot.current) {
          save("conflict");
          return false;
        }
        return true;
      } catch {
        save("unavailable");
        return false;
      }
    }
    const changed = event => {
      if (event.key === null || event.key === storageKey) compare();
    };
    const resumed = () => {
      if (document.visibilityState === "visible") compare();
    };
    // Saving runs before this effect, but its status update renders later.
    // Never replace a valid pointer with an edit that exceeded the quota.
    if (actions.current.canRemember() && compare()) rememberPage(project, page);
    window.addEventListener("storage", changed);
    window.addEventListener("pageshow", compare);
    document.addEventListener("visibilitychange", resumed);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("pageshow", compare);
      document.removeEventListener("visibilitychange", resumed);
    };
  }, [project, page, saved, storageKey, snapshot, save, blocked]);
}

export function ScreenPicker({ pages, page, go }) {
  const labels = screenLabels(pages);
  return (
    <label className="screenPicker">
      <span>{pages.indexOf(page) + 1} / {pages.length}</span>
      <select aria-label="Écran du projet" value={page.id} onChange={event => go(event.target.value)}>
        {pages.map((item, index) => (
          <option value={item.id} key={item.id}>{labels[index]}</option>
        ))}
      </select>
    </label>
  );
}

export function StorageNotice({ status, backup, panel }) {
  if (status === "saved") return null;
  return (
    <div className="storageNotice" role="alert" inert={panel ? "" : undefined}>
      <span>{status === "conflict" ? "Modifié ailleurs. Sauvegarde suspendue."
        : status === "invalid" ? "Sauvegarde illisible. Original conservé."
        : "Stockage indisponible. Modifications en mémoire."}</span>
      <button onClick={backup}>Exporter la session</button>
    </div>
  );
}
