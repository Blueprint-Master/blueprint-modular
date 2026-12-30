import React, { useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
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

// A modal dialog, not a popover: most of the workspace is an iframe, which
// swallows the outside tap a popover needs. Android Back and Escape stay native.
export function ScreenPicker({ pages, page, go }) {
  const list = useRef(null);
  const [open, toggle] = useState(false);
  useLayoutEffect(() => {
    if (!open) return;
    list.current.showModal();
    list.current.querySelector("[aria-current]")?.focus();
  }, [open]);
  if (pages.length < 2) return null;
  const labels = screenLabels(pages);
  const current = pages.indexOf(page);
  function move(event) {
    const all = [...list.current.querySelectorAll("button")];
    const at = all.indexOf(document.activeElement);
    const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    all[(next + all.length) % all.length].focus();
  }
  return (
    <div className="screenPicker">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${labels[current]}, écran ${current + 1} sur ${pages.length}. Changer d’écran`}
        onClick={() => toggle(true)}
      >
        <strong>{labels[current]}</strong>
        <small>{current + 1}/{pages.length}</small>
        <ChevronDown aria-hidden />
      </button>
      {open && (
        <dialog
          className="screenList"
          ref={list}
          aria-label="Écrans du projet"
          onKeyDown={move}
          onClose={() => toggle(false)}
          onClick={event => {
            // The list fills the dialog: only the backdrop targets it directly.
            if (event.target === event.currentTarget) list.current.close();
          }}
        >
          <div>
            {pages.map((item, index) => (
              <button
                type="button"
                key={item.id}
                aria-current={item === page ? "true" : undefined}
                onClick={() => {
                  list.current.close();
                  if (item !== page) go(item.id);
                }}
              >
                <small>{index + 1}</small>
                <span>{labels[index]}</span>
                {item === page && <Check aria-hidden />}
              </button>
            ))}
          </div>
        </dialog>
      )}
    </div>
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
