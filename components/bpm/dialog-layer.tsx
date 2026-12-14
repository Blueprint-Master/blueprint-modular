"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Layer = {
  panel: HTMLElement;
  backdrop: HTMLElement;
  restore: HTMLElement | null;
  dismiss: () => void;
};
type Stack = {
  layers: Layer[];
  release: () => void;
};

// Multiple React roots may share a document. The toolbar of an iframe must
// never receive keyboard events or scroll locks belonging to its parent.
const stacks = new WeakMap<Document, Stack>();

function top(stack: Stack) {
  return stack.layers[stack.layers.length - 1];
}

function controls(panel: HTMLElement) {
  const elements = panel.querySelectorAll<HTMLElement>(
    'a[href],button,input,textarea,select,summary,[contenteditable="true"],[tabindex]'
  );
  return Array.from(elements).filter(el => {
    if (el.tabIndex < 0 || el.matches(':disabled,input[type="hidden"]') ||
        el.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
    for (let node: HTMLElement | null = el; node; node = node.parentElement) {
      const css = node.ownerDocument.defaultView?.getComputedStyle(node);
      if (css?.visibility === "hidden" || css?.display === "none") return false;
      if (node === panel) break;
    }
    return true;
  }).sort((a, b) => (a.tabIndex || Infinity) - (b.tabIndex || Infinity));
}

function enter(panel: HTMLElement) {
  (controls(panel)[0] ?? panel).focus({ preventScroll: true });
}

function install(doc: Document): Stack {
  const style = doc.body.style;
  const previous = style.getPropertyValue("overflow");
  const priority = style.getPropertyPriority("overflow");
  style.setProperty("overflow", "hidden");

  const keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    const active = top(stack);
    if (!active) return;
    const { panel } = active;
    if (event.key === "Escape") {
      // The first Escape belongs to the field, not to the containing dialog.
      if (panel.querySelector("[data-bpm-popup]")) return;
      event.preventDefault();
      if (!event.repeat) active.dismiss();
    } else if (event.key === "Tab") {
      const items = controls(panel);
      const index = items.findIndex(el => el === doc.activeElement);
      if (index < 0 || (event.shiftKey ? index === 0 : index === items.length - 1)) {
        event.preventDefault();
        (items[event.shiftKey ? items.length - 1 : 0] ?? panel).focus();
      }
    }
  };

  const focusin = (event: FocusEvent) => {
    const active = top(stack);
    if (active && !active.panel.contains(event.target as Node)) enter(active.panel);
  };

  const stack: Stack = {
    layers: [],
    release() {
      doc.removeEventListener("keydown", keydown);
      doc.removeEventListener("focusin", focusin);
      if (style.overflow === "hidden") style.setProperty("overflow", previous, priority);
      stacks.delete(doc);
    },
  };
  stacks.set(doc, stack);
  doc.addEventListener("keydown", keydown);
  doc.addEventListener("focusin", focusin);
  return stack;
}

function register(panel: HTMLElement, dismiss: () => void, opener: HTMLElement | null) {
  const doc = panel.ownerDocument;
  const stack = stacks.get(doc) ?? install(doc);
  const backdrop = panel.parentElement!;
  const layer: Layer = { panel, backdrop, restore: opener, dismiss };
  const lower = top(stack);
  stack.layers.push(layer);
  backdrop.style.zIndex = String(Number(lower?.backdrop.style.zIndex ?? 99999) + 1);
  if (!panel.contains(doc.activeElement)) enter(panel);
  if (lower) {
    lower.backdrop.setAttribute("inert", "");
    lower.backdrop.setAttribute("aria-hidden", "true");
  }
  return () => {
    const wasTop = layer === top(stack);
    const index = stack.layers.indexOf(layer);
    stack.layers.splice(index, 1);
    // If a parent closes before its child, retain the original opener.
    const above = stack.layers[index];
    if (above && (!above.restore?.isConnected || panel.contains(above.restore))) {
      above.restore = layer.restore;
    }
    backdrop.removeAttribute("inert");
    backdrop.removeAttribute("aria-hidden");
    if (!wasTop) return;
    const next = top(stack);
    if (next) {
      next.backdrop.removeAttribute("inert");
      next.backdrop.removeAttribute("aria-hidden");
    } else stack.release();
    if (layer.restore?.isConnected && (!next || next.panel.contains(layer.restore))) {
      layer.restore.focus({ preventScroll: true });
    }
    if (next && !next.panel.contains(doc.activeElement)) enter(next.panel);
  };
}

/** One dialog lifecycle for modal, drawer and confirmation. No global access during SSR. */
export function useDialogLayer(open: boolean, onDismiss: () => void, busy = false) {
  const panel = useRef<HTMLDivElement>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const current = useRef({ onDismiss, busy });
  const opener = useRef<HTMLElement | null>(null);
  const marker = useCallback((node: HTMLSpanElement | null) => {
    if (!node) return;
    const doc = node.ownerDocument;
    opener.current = doc.activeElement as HTMLElement | null;
    // Keep product tokens, fonts and live theme changes scoped to the product.
    setHost(node.closest<HTMLElement>("[data-bpm-product]") ?? doc.body);
  }, []);
  useEffect(() => {
    current.current = { onDismiss, busy };
  });
  const dismiss = () => {
    const node = panel.current;
    const stack = node && stacks.get(node.ownerDocument);
    if (stack && top(stack)?.panel === node && !current.current.busy) current.current.onDismiss();
  };
  useEffect(() => {
    if (!open || !host || !panel.current) return;
    const node = panel.current;
    const focused = node.ownerDocument.activeElement as HTMLElement | null;
    return register(node, dismiss, node.contains(focused) ? opener.current : focused);
  }, [open, host]);
  useEffect(() => {
    const node = panel.current;
    if (!node || !open || !host) return;
    const stack = stacks.get(host.ownerDocument);
    if (stack && top(stack).panel === node) {
      if (busy) node.focus({ preventScroll: true });
      else if (node.ownerDocument.activeElement === node) enter(node);
    }
  }, [busy, open, host]);
  function backdropClick(event: React.MouseEvent) {
    event.stopPropagation();
    if (event.target === event.currentTarget) dismiss();
  }
  return {
    panelProps: { ref: panel, tabIndex: -1, "data-bpm-dialog": "" },
    dismiss,
    backdropClick,
    render: (content: React.ReactNode) => (
      <>
        <span hidden aria-hidden="true" ref={marker} />
        {host && createPortal(content, host)}
      </>
    ),
  };
}

/** Portal outside the scrollable content, inside its owning focus boundary. */
export function usePopupHost(anchor: React.RefObject<HTMLElement | null>) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const marker = useCallback((node: HTMLSpanElement | null) => {
    if (!node) return;
    // Resolve the anchor after React attaches DOM refs, including on hydration.
    const field = anchor.current ?? node;
    setHost(field.closest<HTMLElement>("[data-bpm-dialog], [data-bpm-product]") ?? field.ownerDocument.body);
  }, [anchor]);
  return {
    host,
    render: (content: React.ReactNode) => (
      <>
        <span hidden aria-hidden="true" ref={marker} />
        {host && content && createPortal(content, host)}
      </>
    ),
  };
}

function popupEscape(event: KeyboardEvent, anchor: HTMLElement | null) {
  if (!anchor || event.key !== "Escape" || event.defaultPrevented || event.isComposing || event.repeat) return false;
  const stack = stacks.get(anchor.ownerDocument);
  if (stack ? !top(stack).panel.contains(anchor) : !!anchor.closest("[data-bpm-dialog]")) return false;
  event.preventDefault();
  anchor.focus({ preventScroll: true });
  return true;
}

export function usePopupEscape(
  anchor: React.RefObject<HTMLElement | null>,
  open: boolean,
  close: () => void,
) {
  useEffect(() => {
    const doc = anchor.current?.ownerDocument;
    if (!doc || !open) return;
    const escape = (event: KeyboardEvent) => {
      if (popupEscape(event, anchor.current)) close();
    };
    doc.addEventListener("keydown", escape);
    return () => doc.removeEventListener("keydown", escape);
  }, [open, close, anchor]);
}

/** Fit calendar and clock pickers around their field, including inside a scrolling drawer. */
export function usePicker(
  anchor: React.RefObject<HTMLElement | null>,
  popup: React.RefObject<HTMLElement | null>,
  close: () => void,
) {
  const portal = usePopupHost(anchor);
  usePopupEscape(anchor, !!portal.host, close);
  useEffect(() => {
    const field = anchor.current;
    const content = popup.current;
    const doc = field?.ownerDocument;
    const view = doc?.defaultView;
    if (!view || !content || !field || !doc) return;
    const outside = (e: MouseEvent) => {
      if (!content.contains(e.target as Node) && !field.contains(e.target as Node)) close();
    };
    const position = () => {
      const r = field.getBoundingClientRect();
      const max = view.innerWidth - 16;
      const below = view.innerHeight - r.bottom - 14;
      const above = r.top - 14;
      const flip = below < content.scrollHeight && above > below;
      Object.assign(content.style, {
        left: Math.max(8, Math.min(r.left, max + 8 - content.offsetWidth)) + "px",
        top: flip ? "auto" : r.bottom + 6 + "px",
        bottom: flip ? view.innerHeight - r.top + 6 + "px" : "auto",
        maxHeight: Math.max(0, Math.min(content.classList.contains("bpm-time-picker-popover") ? 280 : Infinity, flip ? above : below)) + "px",
        maxWidth: Math.max(0, max) + "px",
        boxSizing: "border-box",
        overflow: "auto",
      });
    };
    position();
    doc.addEventListener("mousedown", outside, true);
    view.addEventListener("scroll", position, true);
    view.addEventListener("resize", position);
    return () => {
      doc.removeEventListener("mousedown", outside, true);
      view.removeEventListener("scroll", position, true);
      view.removeEventListener("resize", position);
    };
  }, [anchor, popup, close, portal.host]);
  return portal.render;
}
