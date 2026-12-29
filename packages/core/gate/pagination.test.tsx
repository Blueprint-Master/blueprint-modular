import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { bpm } from "../src/bpm";
import { BpmI18nProvider } from "../src/essentials";

afterEach(cleanup);

it.each([
  { page: 8, totalPages: 3, label: "Page 3 sur 3", direction: "Page précédente", target: 2 },
  { page: -2, totalPages: 3, label: "Page 1 sur 3", direction: "Page suivante", target: 2 },
  { page: 2, totalPages: 5, label: "Page 2 sur 5", direction: "Page suivante", target: 3 },
])("navigates from the displayed page for $page/$totalPages", ({ page, totalPages, label, direction, target }) => {
  const change = vi.fn();
  render(bpm.pagination({ page, totalPages, onPageChange: change }));
  expect(screen.getByText(label)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: direction }));
  expect(change.mock.calls).toEqual([[target]]);
});

it.each([
  { page: 4, totalPages: 0, message: "No pages" },
  { page: 4, totalPages: -1, message: "Pagination unavailable" },
  { page: 4, totalPages: 5.5, message: "Pagination unavailable" },
  { page: 4, totalPages: Infinity, message: "Pagination unavailable" },
  { page: Number.NaN, totalPages: 5, message: "Pagination unavailable" },
  { page: 1.5, totalPages: 5, message: "Pagination unavailable" },
  { page: Number.MAX_SAFE_INTEGER + 1, totalPages: 5, message: "Pagination unavailable" },
])("does not navigate on $page/$totalPages", ({ page, totalPages, message }) => {
  const change = vi.fn();
  render(
    <BpmI18nProvider locale="en">
      {bpm.pagination({ page, totalPages, onPageChange: change })}
    </BpmI18nProvider>,
  );
  expect(screen.getByText(message)).toBeTruthy();
  const buttons = screen.getAllByRole<HTMLButtonElement>("button");
  expect(buttons.map(button => button.disabled)).toEqual([true, true]);
  buttons.forEach(button => fireEvent.click(button));
  expect(change).not.toHaveBeenCalled();
});

it("retains a legitimate zero count and hides an invalid optional count", () => {
  const props = { page: 1, totalPages: 0, pageSize: 10, onPageChange: vi.fn() };
  const view = render(bpm.pagination({ ...props, totalItems: 0 }));
  expect(screen.getByText("0 élément")).toBeTruthy();
  view.rerender(bpm.pagination({ ...props, totalItems: Number.NaN }));
  expect(screen.queryByText("NaN élément")).toBeNull();
});

it.each([0, 3])("keeps the surviving page after data shrink to %i rows and grow again", (remaining) => {
  const rows = ["A", "B", "C", "D", "E", "F"].map(name => ({ name }));
  const explorer = (data: typeof rows) => bpm.dataExplorer({
    data, columns: [{ key: "name", label: "Nom" }], pageSize: 2,
  });
  const view = render(explorer(rows));
  const next = () => fireEvent.click(screen.getByRole("button", { name: "Page suivante" }));
  next();
  next();
  const displayed = () => [...view.container.querySelectorAll("tbody td")].map(cell => cell.textContent);
  expect(displayed()).toEqual(["E", "F"]);
  view.rerender(explorer(rows.slice(0, remaining)));
  expect(displayed()).toEqual(remaining ? ["C"] : []);
  view.rerender(explorer(rows));
  expect(displayed()).toEqual(remaining ? ["C", "D"] : ["A", "B"]);
});
