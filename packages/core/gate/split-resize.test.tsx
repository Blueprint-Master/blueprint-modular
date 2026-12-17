import React from "react";
import { act, fireEvent, render } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { bpm } from "../src/bpm";

it("keeps both drafts when switching between stacked and resizable panes", () => {
  let resize = () => {};
  const mq = {
    matches: false,
    addEventListener: (_: string, fn: () => void) => { resize = fn; },
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal("matchMedia", () => mq);
  try {
    const view = render(bpm.splitView({
      left: <input aria-label="Left" />, right: <input aria-label="Right" />,
    }));
    for (const label of ["Left", "Right"])
      fireEvent.change(view.getByLabelText(label), { target: { value: label } });
    for (const stacked of [true, false]) {
      act(() => { mq.matches = stacked; resize(); });
      for (const label of ["Left", "Right"])
        expect((view.getByLabelText(label) as HTMLInputElement).value).toBe(label);
    }
    view.unmount();
    expect(mq.removeEventListener).toHaveBeenCalledWith("change", resize);
  } finally {
    vi.unstubAllGlobals();
  }
});
