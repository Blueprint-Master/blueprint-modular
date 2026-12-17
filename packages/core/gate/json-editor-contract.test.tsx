import React from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JsonEditor } from "../../../components/bpm/JsonEditor";
import { BpmI18nProvider } from "../../../components/bpm/i18n";

const cases: [string, string, boolean, string?][] = JSON.parse(
  readFileSync(resolve(__dirname, "../../../docs/json-editor/cases.json"), "utf8"),
);
afterEach(cleanup);

describe("JSON editor syntax and value preservation", () => {
  it.each(cases)("%s", (_name, text, valid, pretty) => {
    const onChange = vi.fn();
    const ui = render(<JsonEditor value="{}" onChange={onChange} />);
    const field = ui.getByRole("textbox") as HTMLTextAreaElement;
    fireEvent.change(field, { target: { value: text } });
    expect(onChange.mock.calls).toEqual([[text, valid]]);
    expect(field.getAttribute("aria-invalid")).toBe(String(!valid));
    expect(field.getAttribute("aria-describedby")).toBe(ui.getByRole("status").id);
    expect(ui.getByRole("status").textContent === "JSON valide").toBe(valid);
    fireEvent.blur(field);
    expect(field.value).toBe(pretty ?? text);
    expect(onChange.mock.calls).toEqual(pretty ? [[text, true], [pretty, true]] : [[text, valid]]);
  });

  it("supports correction and an external value without echoing props", () => {
    const onChange = vi.fn();
    const ui = render(<JsonEditor value="" onChange={onChange} />);
    expect(ui.getByRole("status").textContent).toBe("Saisissez une valeur JSON.");
    const field = ui.getByRole("textbox");
    fireEvent.change(field, { target: { value: "false" } });
    expect(ui.getByRole("status").textContent).toBe("JSON valide");
    ui.rerender(<JsonEditor value="{" onChange={onChange} showValidation={false} />);
    expect(ui.queryByRole("status")).toBeNull();
    expect(field.hasAttribute("aria-describedby")).toBe(false);
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(onChange.mock.calls).toEqual([["false", true]]);
  });

  it("distinguishes missing from malformed without repeating private content", () => {
    const ui = render(<BpmI18nProvider locale="en">
      <JsonEditor value=" " onChange={vi.fn()} />
      <JsonEditor value="private" onChange={vi.fn()} />
    </BpmI18nProvider>);
    const messages = ui.getAllByRole("status");
    expect(messages[0].textContent).toBe("Enter a JSON value.");
    expect(messages[1].textContent).toMatch(/^Invalid JSON/);
    expect(messages[1].textContent).not.toContain("private");
    expect(messages[0].id).not.toBe(messages[1].id);
  });
});
