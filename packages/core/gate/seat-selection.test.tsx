import React from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SeatMap, type CabinSeat } from "../../../components/bpm/SeatMap";
import { BpmI18nProvider } from "../../../components/bpm/i18n";

afterEach(cleanup);
const a = { id: "a", label: "1A" };
const b = { id: "b", label: "1B" };
const row = { id: "1", label: "1", seats: [a, null, b] };
const rows = [row];

it.each([
  [row, { ...row, id: "2", seats: [{ ...a, status: "occupied" }] }],
  [row, { ...row, seats: [] }],
  [{ ...row, seats: [a, { ...b, status: "unknown" }] }],
  [{ ...row, seats: [a, { ...b, label: " " }] }],
])("prevents selection on an ambiguous cabin %j", (data) => {
  const ui = render(<SeatMap rows={data as typeof rows} />);
  expect(ui.queryAllByRole("button")).toHaveLength(0);
  ui.getByRole("alert");
});

it("drops unavailable local choices without emitting or reviving them", () => {
  const change = vi.fn();
  const view = (status: CabinSeat["status"]) => <SeatMap multiple onSelectionChange={change}
    rows={[{ ...row, seats: [{ ...a, status }, b] }]} defaultSelectedSeatIds={["a", "b"]} />;
  const ui = render(view("available"));
  ui.rerender(view("occupied"));
  ui.rerender(view("available"));
  expect(change).not.toHaveBeenCalled();
  expect(ui.getAllByRole("button", { pressed: true })).toHaveLength(1);
  fireEvent.click(ui.getByRole("button", { name: /1B/ }));
  expect(change).toHaveBeenCalledWith([], b);
});

it("does not arbitrarily pick a seat when multiple becomes single", () => {
  const ui = render(<SeatMap rows={rows} multiple defaultSelectedSeatIds={["a","b"]} />);
  ui.rerender(<SeatMap rows={rows} />);
  expect(ui.queryAllByRole("button", { pressed: true })).toHaveLength(0);
  ui.rerender(<SeatMap rows={rows} multiple />);
  expect(ui.queryAllByRole("button", { pressed: true })).toHaveLength(0);
});

it("does not maintain a hidden selection behind controlled props", () => {
  const change = vi.fn();
  const ui = render(<SeatMap rows={rows} selectedSeatIds={["b"]} onSelectionChange={change} />);
  fireEvent.click(ui.getByRole("button", { name: /1A/ }));
  expect(change).toHaveBeenCalledWith(["a"], a);
  ui.getByRole("button", { name: /1B/, pressed: true });
  ui.rerender(<SeatMap rows={rows} />);
  expect(ui.queryAllByRole("button", { pressed: true })).toHaveLength(0);
});

it("names disabled and available seats in English", () => {
  const ui = render(<BpmI18nProvider locale="en"><SeatMap
    rows={[{ ...row, seats: [a, { ...b, status: "blocked" }] }]} /></BpmI18nProvider>);
  ui.getByRole("button", { name: "Seat 1A, available" });
  expect(ui.getByRole("button", { name: "Seat 1B, blocked" }).hasAttribute("disabled")).toBe(true);
  ui.getByText("No seat selected.");
});
