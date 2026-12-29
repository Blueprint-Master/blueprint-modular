import { describe, expect, it, vi } from "vitest";
import { POST } from "../app/api/mcp/route";
import { brief } from "../studio/src/assistant.js";
import { info } from "../studio/src/planner.js";

vi.mock("../studio/src/planner.js", async (importOriginal) => {
  const planner = await importOriginal<typeof import("../studio/src/planner.js")>();
  return { ...planner, info: vi.fn(planner.info) };
});

const cases = [
  ["app", ["Heure mondiale", "bpm.lineChart", "bpm.timeInput"], ["ready", "ready", "ready"]],
  ["site", ["bpm.timeInput", "bpm.lineChart", "bpm.timeInput"], ["ready", "ready", "ready"]],
  ["desktop", ["bpm.lineChart", "carte"], ["ready", "review"]],
  ["extension", ["bpm.seatMap", "télécharger les prévisions météo de Paris"], ["sample", "unmatched"]],
] as const;

describe("prepare_screen selects operational contracts on demand", () => {
  it.each(cases)("%s returns the same ordered contracts as the full catalogue", async (target, intents, actions) => {
    const full = brief(target);
    vi.mocked(info).mockClear();

    const response = await POST(new Request("http://localhost/api/mcp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0", id: 1, method: "tools/call",
        params: { name: "prepare_screen", arguments: { target, intents } },
      }),
    }));
    expect(response.status).toBe(200);
    const wire = await response.text();
    const data = wire.startsWith("{") ? wire :
      wire.split("\n").find(line => line.startsWith("data:"))!.slice(5);
    const result = JSON.parse(data).result;
    expect(result.isError).not.toBe(true);
    const job = JSON.parse(result.content[0].text);
    expect(job.steps.map(step => step.action)).toEqual(actions);
    const selected = new Set(job.steps.filter(step => step.action === "ready")
      .map(step => step.options[0].name));
    const expected = full.controls.filter(control => selected.has(control.name));
    expect(job.controls).toEqual(JSON.parse(JSON.stringify(expected)));
    expect(vi.mocked(info).mock.calls.map(([name]) => name))
      .toEqual(expected.map(control => control.name));
    expect(job.example === null).toBe(actions.some(action => action !== "ready"));
  });
});
