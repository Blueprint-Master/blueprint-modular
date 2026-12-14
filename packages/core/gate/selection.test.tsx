import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { bpm } from "../src/portable";
describe("Selection 0.4.2", () => {
  it("reveals only the active answer and records a deliberate choice", () => {
    const onReview = vi.fn(),
      card = (question: string) =>
        bpm.reviewCard({ question, answer: "Tokyo", onReview });
    const ui = render(card("Capitale du Japon ?"));
    expect(screen.queryByText("Tokyo")).toBeNull();
    const reveal = () => fireEvent.click(screen.getByText("Voir la réponse"));
    reveal();
    expect(screen.getByText("Tokyo")).toBeTruthy();
    ui.rerender(card("Lieu des jeux en 1964 ?"));
    expect(screen.queryByText("Tokyo")).toBeNull();
    reveal();
    fireEvent.click(screen.getByText("À revoir"));
    expect(onReview).toHaveBeenCalledWith(false);
    expect(screen.queryByText("Tokyo")).toBeNull();
  });
  it("deduplicates colors and refuses arbitrary CSS", () => {
    const onChange = vi.fn();
    render(
      bpm.swatchPicker({
        label: "Palette",
        value: "#ffffff",
        onChange,
        options: [
          "#ffffff",
          "#aabb00",
          "#AABB00",
          "url(http://example.org)",
        ].map((hex) => ({ hex, label: hex })),
      }),
    );
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    fireEvent.click(screen.getByLabelText("#aabb00"));
    expect(onChange).toHaveBeenCalledWith("#aabb00");
  });
  it("returns visible tasks once in their original order", () => {
    const onChange = vi.fn();
    render(
      bpm.checklist({
        label: "Todo",
        items: ["a", "a", "b", "c"].map((id) => ({
          id,
          label: id,
          disabled: id === "c",
        })),
        checked: ["b", "b", "unknown"],
        onChange,
      }),
    );
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    expect(screen.getByLabelText("c")).toHaveProperty("disabled", true);
    fireEvent.click(screen.getByLabelText("a"));
    expect(onChange).toHaveBeenCalledWith(["a", "b"]);
  });
  it("uses the same instant across day boundaries and survives invalid zones", () => {
    const instant = Date.UTC(2026, 0, 1, 1);
    const ui = render(
      bpm.worldClock({
        instant,
        cities: ["America/New_York", "Asia/Tokyo", "Invalid/Zone"].map(
          (zone) => ({ name: zone, zone }),
        ),
      }),
    );
    const times = ui.container.querySelectorAll("time");
    expect(times).toHaveLength(2);
    expect(times[0].dateTime).toBe(times[1].dateTime);
    expect(times[0].textContent).toContain("31");
    expect(times[1].textContent).toContain("10:00");
    expect(screen.getByRole("status").textContent).toContain("indisponible");
  });
});
