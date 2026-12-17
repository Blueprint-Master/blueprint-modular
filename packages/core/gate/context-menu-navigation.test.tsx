import React from "react";
import { renderToString } from "react-dom/server";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ContextMenu } from "../../../components/bpm/ContextMenu";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const trigger = <button type="button">Sections</button>;
const options = [
  { id: "x", label: "Locked", disabled: true },
  { id: "a", label: "One" },
  { id: "b", label: "Two" },
];
const item = (name: string) => screen.getByRole("menuitem", { name });

it("renders a closed menu on the server", () => {
  const html = renderToString(<ContextMenu trigger={trigger} items={options} />);
  expect(html).toContain("Sections");
  expect(html).not.toContain('role="menu"');
});

it("focuses the first enabled option and skips disabled items with arrows, Home and End", () => {
  render(<ContextMenu trigger={trigger} triggerOn="click" items={options} />);
  const button = screen.getByRole("button");
  fireEvent.click(button);
  expect(item("One")).toHaveFocus();
  fireEvent.keyDown(item("One"), { key: "ArrowUp" });
  expect(item("Two")).toHaveFocus();
  fireEvent.keyDown(item("Two"), { key: "ArrowDown" });
  expect(item("One")).toHaveFocus();
  fireEvent.keyDown(item("One"), { key: "End" });
  expect(item("Two")).toHaveFocus();
  fireEvent.keyDown(item("Two"), { key: "Home" });
  expect(item("One")).toHaveFocus();
  fireEvent.keyDown(item("One"), { key: "Escape", isComposing: true });
  expect(item("One")).toHaveFocus();
  fireEvent.keyDown(item("One"), { key: "Escape" });
  expect(screen.queryByRole("menu")).toBeNull();
  expect(button).toHaveFocus();
});

it("returns to the trigger after a selection but never steals focus from an outside click", () => {
  const onSelect = vi.fn();
  render(<><ContextMenu trigger={trigger} items={[{ ...options[1], onSelect }]} /><button>Other</button></>);
  const button = screen.getByText("Sections");
  fireEvent.contextMenu(button, { clientX: 70, clientY: 28 });
  fireEvent.click(item("One"));
  expect(onSelect).toHaveBeenCalledTimes(1);
  expect(button).toHaveFocus();
  fireEvent.keyDown(button, { key: "F10", shiftKey: true });
  expect(item("One")).toHaveFocus();
  const other = screen.getByText("Other");
  fireEvent.mouseDown(other);
  other.focus();
  expect(screen.queryByRole("menu")).toBeNull();
  expect(other).toHaveFocus();
  expect(onSelect).toHaveBeenCalledTimes(1);
});

it("clamps the measured menu on both axes at the pointer and on resize", () => {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(120);
  render(<ContextMenu trigger={trigger} items={options} />);
  fireEvent.contextMenu(screen.getByText("Sections"), { clientX: innerWidth - 1, clientY: innerHeight - 1 });
  const popup = screen.getByRole("menu");
  expect(popup.style.left).toBe(innerWidth - 208 + "px");
  expect(popup.style.top).toBe(innerHeight - 128 + "px");
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(240);
  fireEvent.resize(window);
  expect(popup.style.left).toBe(innerWidth - 248 + "px");
});

it("anchors click activation to the trigger and provides a fallback focus target", () => {
  render(<ContextMenu trigger={trigger} items={[options[0]]} triggerOn="click" />);
  const button = screen.getByRole("button");
  vi.spyOn(button, "getBoundingClientRect").mockReturnValue(new DOMRect(34, 20, 90, 40));
  fireEvent.click(button);
  const popup = screen.getByRole("menu");
  expect(popup.style.left).toBe("34px");
  expect(popup.style.top).toBe("64px");
  expect(popup).toHaveFocus();
  expect(fireEvent.keyDown(popup, { key: "Tab" })).toBe(true);
  expect(screen.queryByRole("menu")).toBeNull();
});
