"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePopupEscape } from "./dialog-layer";

export interface ContextMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect?: () => void;
}

/**
 * @component bpm.contextMenu
 * @description Menu contextuel (clic droit ou clic bouton).
 */
export interface ContextMenuProps {
  items: ContextMenuItem[];
  trigger: React.ReactNode;
  triggerOn?: "contextmenu" | "click";
  className?: string;
}

/**
 * @component bpm.contextMenu
 * @description Menu contextuel positionné dynamiquement, déclenché par clic droit ou clic simple.
 * @example
 * bpm.contextMenu({ items: [{ id: "copy", label: "Copier", onSelect: copy }], trigger: bpm.button({ children: "Actions" }), triggerOn: "click" })
 *
 * @param {object} props
 * @param {ContextMenuItem[]} props.items - Liste des éléments du menu {id, label, disabled?, onSelect?}. Obligatoire.
 * @param {ReactNode} props.trigger - Élément déclencheur du menu. Obligatoire.
 * @param {"contextmenu"|"click"} [props.triggerOn="contextmenu"] - Mode de déclenchement. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.dropdown, bpm.popover
 */
export function ContextMenu({
  items,
  trigger,
  triggerOn = "contextmenu",
  className = "",
}: ContextMenuProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  // A click or keyboard request follows the button. Right clicks stay at the pointer.
  const [position, setPosition] = useState<{ x: number; y: number } | "button" | null>(null);
  const close = useCallback(() => setPosition(null), []);
  usePopupEscape(opener, position !== null, close);

  function show(e: React.SyntheticEvent<HTMLDivElement>, at: NonNullable<typeof position>) {
    e.preventDefault();
    opener.current = (e.target as Element).closest<HTMLElement>("button,a[href],input,[tabindex]") ?? e.currentTarget;
    setPosition(at);
  }

  useEffect(() => {
    const menu = menuRef.current;
    const anchor = opener.current;
    const doc = menu?.ownerDocument;
    const view = doc?.defaultView;
    if (!position || !menu || !anchor || !doc || !view) return;
    const place = () => {
      const r = anchor.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = menu;
      const flip = r.bottom + height + 12 > view.innerHeight && r.top > view.innerHeight - r.bottom;
      const x = position === "button" ? r.left : position.x;
      const y = position === "button" ? (flip ? r.top - height - 4 : r.bottom + 4) : position.y;
      menu.style.left = Math.max(8, Math.min(x, view.innerWidth - width - 8)) + "px";
      menu.style.top = Math.max(8, Math.min(y, view.innerHeight - height - 8)) + "px";
      menu.style.visibility = "visible";
    };
    place();
    (menu.querySelector<HTMLButtonElement>("button:enabled") ?? menu).focus({ preventScroll: true });
    const outside = (e: Event) => {
      if (!wrapRef.current?.contains(e.target as Node)) close();
    };
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
    observer?.observe(menu);
    view.addEventListener("resize", place);
    view.addEventListener("scroll", place, true);
    doc.addEventListener("mousedown", outside, true);
    doc.addEventListener("pointerdown", outside, true);
    doc.addEventListener("focusin", outside);
    return () => {
      observer?.disconnect();
      view.removeEventListener("resize", place);
      view.removeEventListener("scroll", place, true);
      doc.removeEventListener("mousedown", outside, true);
      doc.removeEventListener("pointerdown", outside, true);
      doc.removeEventListener("focusin", outside);
    };
  }, [position, close]);

  function onMenuKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Tab") {
      close();
      return;
    }
    const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
    if (!buttons.length) return;
    const index = buttons.indexOf(e.target as HTMLButtonElement);
    let next;
    switch (e.key) {
      case "Home": next = 0; break;
      case "End": next = buttons.length - 1; break;
      case "ArrowUp": next = index <= 0 ? buttons.length - 1 : index - 1; break;
      case "ArrowDown": next = (index + 1) % buttons.length; break;
      default: return;
    }
    e.preventDefault();
    buttons[next].focus();
  }

  return (
    <div ref={wrapRef} className={className} style={{ position: "relative", display: "inline-block" }}>
      <div
        tabIndex={-1}
        onContextMenu={e => {
          if (triggerOn === "contextmenu") show(e, { x: e.clientX, y: e.clientY });
        }}
        onClick={e => {
          if (triggerOn === "click") position ? close() : show(e, "button");
        }}
        onKeyDown={e => {
          if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10") ||
              (triggerOn === "click" && e.key === "ArrowDown")) show(e, "button");
        }}
      >
        {trigger}
      </div>
      {position && (
        <div
          ref={menuRef}
          role="menu"
          data-bpm-popup=""
          tabIndex={-1}
          onKeyDown={onMenuKey}
          style={{
            position: "fixed",
            visibility: "hidden",
            boxSizing: "border-box",
            width: "max-content",
            minWidth: "min(160px, 100vw - 16px)",
            maxWidth: "calc(100vw - 16px)",
            maxHeight: "calc(100vh - 16px)",
            overflow: "auto",
            zIndex: 10000,
            background: "var(--bpm-surface)",
            border: "1px solid var(--bpm-border)",
            borderRadius: "var(--bpm-radius-sm)",
            boxShadow: "var(--bpm-shadow-md)",
            padding: 4,
          }}
        >
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              role="menuitem"
              tabIndex={-1}
              disabled={it.disabled}
              onClick={() => {
                if (!it.disabled) {
                  close();
                  opener.current?.focus({ preventScroll: true });
                  it.onSelect?.();
                }
              }}
              style={{
                display: "block",
                width: "100%",
                boxSizing: "border-box",
                whiteSpace: "normal",
                overflowWrap: "anywhere",
                textAlign: "left",
                padding: "8px 12px",
                border: "none",
                background: "transparent",
                color: it.disabled ? "var(--bpm-text-muted)" : "var(--bpm-text-primary)",
                fontSize: "var(--bpm-font-size-base)",
                cursor: it.disabled ? "not-allowed" : "pointer",
                borderRadius: "var(--bpm-radius-sm)",
              }}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
