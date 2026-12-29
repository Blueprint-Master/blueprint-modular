import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { bpm } from "../src/bpm";
import { BpmI18nProvider } from "../src/essentials";

afterEach(cleanup);
const context = { reference: 4, direction: "higher_is_better" } as const;

it.each([NaN, Infinity, -1, 6])("abstains from displaying a score of %s", (value) => {
  render(<BpmI18nProvider locale="en">{bpm.rating({ value, context })}</BpmI18nProvider>);
  expect(screen.getByRole("status").textContent?.trim()).toBe("Rating unavailable");
  expect(screen.queryByRole("button")).toBeNull();
});

it.each([0, 4.5, Infinity, 101])("rejects an invalid scale of %s", (max) => {
  render(bpm.rating({ max }));
  expect(screen.getByRole("status").textContent?.trim()).toBe("Note indisponible");
  expect(screen.queryByRole("button")).toBeNull();
});

it("judges the explicit rating when the history is stale and recovers trend when it catches up", () => {
  const view = render(bpm.rating({ value: 1, context, history:[{t:0,v:4},{t:1,v:5}] }));
  expect(screen.getByRole("group").getAttribute("data-judgment")).toBe("unfavorable");
  expect(screen.getByRole("status").textContent).not.toContain("↗");
  view.rerender(bpm.rating({ value:5, context, history:[{t:1,v:5},{t:0,v:1}] }));
  expect(screen.getByRole("group").getAttribute("data-judgment")).toBe("favorable");
  expect(screen.getByRole("status").textContent).toContain("↗");
});

it("retains the scalar judgment if history exceeds the scale", () => {
  render(bpm.rating({ value:5, context, history:[{t:0,v:9},{t:1,v:5}] }));
  expect(screen.getByRole("group").getAttribute("data-judgment")).toBe("favorable");
  expect(screen.getByRole("status").textContent).not.toContain("↘");
});

it("describes fractional input faithfully and emits whole choices on click", () => {
  const onChange = vi.fn();
  const view = render(bpm.rating({ value: 2.5, onChange }));
  expect(screen.getByRole("group", { name: "Note 2,5 sur 5" })).toBeTruthy();
  expect(screen.getByText("2,5 / 5")).toBeTruthy();
  expect(screen.queryByRole("button", { pressed:true })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "4 sur 5" }));
  expect(onChange.mock.calls).toEqual([[4]]);
  view.rerender(bpm.rating({ value:4, onChange, disabled:true }));
  expect(screen.getByRole("button", { pressed:true }).getAttribute("aria-label")).toBe("4 sur 5");
  fireEvent.click(screen.getByRole("button", { name: "1 sur 5" }));
  expect(onChange).toHaveBeenCalledTimes(1);
});
