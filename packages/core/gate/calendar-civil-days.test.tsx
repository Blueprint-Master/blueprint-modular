import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DateInput } from "../../../components/bpm/DateInput";
import { DateRangePicker } from "../../../components/bpm/DateRangePicker";

describe("calendar day contracts", () => {
  it("uses the supplied civil day for the displayed value and both limits", () => {
    const onChange = vi.fn();
    render(<DateInput value="2024-03-01" min="2024-03-01" max="2024-03-02" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "01/03/2024" }));
    const calendar = within(screen.getByRole("dialog"));
    expect(calendar.getByText(/March 2024|Mars 2024/)).toBeVisible();
    expect(calendar.getAllByRole("button", { name: "3", exact: true })[0]).toBeDisabled();
    fireEvent.click(calendar.getAllByRole("button", { name: "2", exact: true })[0]);
    expect(onChange).toHaveBeenCalledWith(new Date(2024, 2, 2));
  });

  it("rejects an impossible calendar day instead of rolling it to the next month", () => {
    render(<DateInput value="2025-02-29" />);
    expect(screen.getByRole("button", { name: "JJ/MM/AAAA" })).toBeVisible();
  });

  it("preserves the local representation of a real instant", () => {
    const iso = "2024-03-01T02:30:00Z";
    const timestamp = new Date(iso);
    const day = String(timestamp.getDate()).padStart(2, "0");
    const month = String(timestamp.getMonth() + 1).padStart(2, "0");
    const label = `${day}/${month}/${timestamp.getFullYear()}`;
    const { rerender } = render(<DateInput value={timestamp} />);
    expect(screen.getByRole("button", { name: label })).toBeVisible();
    rerender(<DateInput value={iso} />);
    expect(screen.getByRole("button", { name: label })).toBeVisible();
  });

  it("takes the intersection of range endpoints and global bounds", () => {
    const onChange = vi.fn();
    const props = { start: "2024-02-12", end: "2024-02-18", min: "2024-02-10", max: "2024-02-25", onChange };
    render(<DateRangePicker {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "12/02/2024" }));
    let calendar = within(screen.getByRole("dialog"));
    expect(calendar.getAllByRole("button", { name: "9", exact: true })[0]).toBeDisabled();
    expect(calendar.getByRole("button", { name: "19" })).toBeDisabled();
    fireEvent.click(calendar.getAllByRole("button", { name: "10", exact: true })[0]);
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 1, 10), new Date(2024, 1, 18));
    fireEvent.click(screen.getByRole("button", { name: "18/02/2024" }));
    calendar = within(screen.getByRole("dialog"));
    expect(calendar.getByRole("button", { name: "11" })).toBeDisabled();
    expect(calendar.getAllByRole("button", { name: "26", exact: true }).at(-1)).toBeDisabled();
    fireEvent.click(calendar.getByRole("button", { name: "25" }));
    expect(onChange).toHaveBeenLastCalledWith(new Date(2024, 1, 12), new Date(2024, 1, 25));
  });
});
