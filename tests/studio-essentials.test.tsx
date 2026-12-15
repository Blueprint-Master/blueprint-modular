// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { Autocomplete } from "@/components/bpm/Autocomplete";
import { DiffViewer } from "@/components/bpm/DiffViewer";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

test("Les flèches déplacent la sélection, Entrée valide une seule option et Échap ferme", () => {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const onSelect = vi.fn();
  const options = ["Lille", "Lyon"].map(label => ({ label, value: label }));
  try {
    act(() => root.render(<Autocomplete options={options} label="Ville" onSelect={onSelect} />));
    const input = host.querySelector("input")!;
    act(() => input.focus());
    const key = (key: string) => act(() => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    });
    key("ArrowDown");
    expect(host.querySelector('[aria-selected="true"]')?.textContent).toBe("Lyon");
    key("Enter");
    expect(onSelect).toHaveBeenCalledWith(options[1]);
    expect(input.getAttribute("aria-expanded")).toBe("false");
    key("ArrowUp");
    key("Escape");
    key("Enter");
    expect(onSelect).toHaveBeenCalledTimes(1);
    key("ArrowDown");
    act(() => (host.querySelector('[role="option"]') as HTMLElement).click());
    expect(onSelect).toHaveBeenLastCalledWith(options[0]);
    expect(onSelect).toHaveBeenCalledTimes(2);
  } finally {
    act(() => root.unmount());
    host.remove();
  }
});

test("Comparateur • lignes et numéros ont la même hauteur explicite dans les deux modes", () => {
  const host = document.createElement("div");
  const root = createRoot(host);
  try {
    for (const mode of ["split","unified"] as const) {
      act(() => root.render(<DiffViewer mode={mode} original="A" modified="B" />));
      const rows = [...host.querySelectorAll("div")].filter(el => el.style.minHeight === "20px");
      expect(rows.length).toBeGreaterThan(0);
      expect(rows.every(el => el.style.lineHeight === "20px")).toBe(true);
    }
  } finally { act(() => root.unmount()); }
});
