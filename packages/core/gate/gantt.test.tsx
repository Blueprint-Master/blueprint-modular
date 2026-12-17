import React from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Gantt, type GanttTask } from "../../../components/bpm/Gantt";
import { BpmI18nProvider } from "../../../components/bpm/i18n";

afterEach(cleanup);
const base = { id: "1", label: "Draft", start: "2024-02-29", end: "2024-03-01", progress: 0 };
const view = (tasks: GanttTask[], click = vi.fn()) =>
  render(<BpmI18nProvider locale="en"><Gantt tasks={tasks} viewMode="day" onTaskClick={click} todayLine={false} /></BpmI18nProvider>);

it.each([
  { start: "" }, { start: "unknown" }, { start: "2023-02-29" }, { end: "2024-02-30" },
  { start: "2024-03-02" }, { progress: NaN }, { progress: Infinity }, { progress: -1 },
  { progress: 101 }, { id: "1" }, { dependencies: ["unknown"] }, { dependencies: ["2"] },
])("rejects a partial or misleading chart %j", (change) => {
  const ui = view([base, { ...base, id: "2", ...change }]);
  expect(ui.queryAllByRole("button")).toHaveLength(0);
  ui.getByRole("alert");
});

it("keeps the epoch, leap day, milestones and timestamps, names buttons and forwards the original task", () => {
  const click = vi.fn();
  const ui = view([base, { ...base, id: "2", label: "Proof", start: "2024-03-01", progress: undefined },
    { ...base, id: "3", label: "Print", start: "2024-03-01T10:00:00+02:00", end: "2024-03-01T08:30:00Z", progress: 100 }], click);
  fireEvent.click(ui.getByRole("button", { name: /Draft.*0%/ }));
  expect(click.mock.calls[0][0]).toBe(base);
  ui.getByRole("button", { name: /Proof.*not provided/ });
  ui.getByRole("button", { name: /Print.*100%/ });
  ui.unmount();
  view([{ ...base, start: "1970-01-01", end: "1970-01-02" }]).getByRole("button", { name: /1970-01-01/ });
});
