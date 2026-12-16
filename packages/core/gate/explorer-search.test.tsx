import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { bpm } from "../src/bpm";
import { BpmI18nProvider } from "../src/essentials";

afterEach(cleanup);
const mount = (locale: "fr" | "en" = "fr") => render(
  <BpmI18nProvider locale={locale}>
    {bpm.dataExplorer({
      columns: [{ key: "team", label: "Team" }],
      data: [{ team: "Lille", internal: "Bravo" }, { team: "Lyon", internal: "Alpha" }],
      searchable: true, exportable: true,
    })}
  </BpmI18nProvider>
);
function search(value: string) {
  fireEvent.change(screen.getByRole("searchbox"), { target: { value } });
}

it("does not match an undisplayed column", () => {
  mount();
  search("Bravo");
  expect(screen.queryByText("Lille")).toBeNull();
});

it("trims a pasted query, then restores all displayed rows", () => {
  mount();
  search("  lYoN  ");
  expect(screen.getByText("Lyon")).toBeTruthy();
  expect(screen.queryByText("Lille")).toBeNull();
  search(" ");
  expect(screen.getByText("Lille")).toBeTruthy();
});

it.each([["fr", "Aucun résultat"], ["en", "No results"]] as const)(
  "reports an empty search in %s and recovers", (locale, message) => {
    mount(locale);
    search("zzz");
    expect(screen.getByRole("status").textContent).toBe(message);
    search("");
    expect(screen.queryByRole("status")).toBeNull();
  }
);
