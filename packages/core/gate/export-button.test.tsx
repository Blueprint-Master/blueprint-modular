import React from "react";
import { render, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ExportButton } from "../../../components/bpm/ExportButton";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function intercept() {
  const blob = vi.fn(() => "blob:local");
  vi.stubGlobal("URL", { createObjectURL: blob, revokeObjectURL: vi.fn() });
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  return { blob, click };
}

it("reads nothing until the user chooses a format", () => {
  const data = vi.fn(() => [{ city: "Lille" }]);
  const ui = render(<ExportButton filename="local" data={data} />);
  fireEvent.click(ui.getByRole("button"));
  expect(data).not.toHaveBeenCalled();
});

it("infers CSV columns from the very same snapshot as the rows", async () => {
  const { blob, click } = intercept();
  let city = false;
  const data = vi.fn(() => city ? [{ city: "Lyon" }] : [{ code: "001" }]);
  const ui = render(<ExportButton filename="local" data={data} csvBOM={false} />);
  city = true;
  fireEvent.click(ui.getByRole("button"));
  fireEvent.click(ui.getByText(/^CSV/));
  expect(click).toHaveBeenCalledTimes(1);
  const file = (blob.mock.calls[0] as unknown as [Blob])[0];
  const text = await new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsText(file);
  });
  expect(text).toBe("city\r\nLyon");
  expect(data).toHaveBeenCalledTimes(1);
});

it("reports a failed provider, then allows a retry without exposing the exception", () => {
  const { click } = intercept();
  let ready = false;
  const ui = render(<ExportButton filename="local" data={() => {
    if (!ready) throw Error("private cause");
    return [{ code: "002" }];
  }} />);
  fireEvent.click(ui.getByRole("button"));
  fireEvent.click(ui.getByText("JSON"));
  expect(ui.getByRole("alert").textContent).not.toContain("private cause");
  expect(click).not.toHaveBeenCalled();
  ready = true;
  fireEvent.click(ui.getByText("JSON"));
  expect(click).toHaveBeenCalledTimes(1);
  expect(ui.queryByRole("alert")).toBeNull();
});
