// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { z } from "zod";
import { useModuleRead } from "@/hooks/useModuleRead";

const rows = z.array(z.string());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each([
  [401, "signIn"], [403, "forbidden"], [503, "unavailable"], [200, "unavailable"],
] as const)("distinguishes %i with null body from an empty collection", async (status, expected) => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(null, { status })));
  const { result } = renderHook(() => useModuleRead("/list", rows));
  await waitFor(() => expect(result.current.state).toEqual({ status: expected }));
});

it("recovers from invalid JSON and network failures without treating them as empty", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(new Response("bad json"))
    .mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(Response.json([])));
  const { result } = renderHook(() => useModuleRead("/list", rows));
  for (let i = 0; i < 2; i++) {
    await waitFor(() => expect(result.current.state.status).toBe("unavailable"));
    act(() => result.current.reload());
    expect(result.current.state.status).toBe("loading");
  }
  await waitFor(() => expect(result.current.state).toEqual({ status: "ready", data: [] }));
});

it("ignores an obsolete filter response even if the request ignores abort", async () => {
  let complete!: (response: Response) => void;
  const delayed = new Promise<Response>(resolve => { complete = resolve; });
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json(["first"]))
    .mockReturnValueOnce(delayed).mockResolvedValueOnce(Response.json(["second"]));
  vi.stubGlobal("fetch", fetcher);
  const { result, rerender } = renderHook((url: string) => useModuleRead(url, rows), { initialProps: "/a" });
  await waitFor(() => expect(result.current.state.status).toBe("ready"));
  rerender("/b");
  expect(result.current.state.status).toBe("loading");
  rerender("/a");
  expect(fetcher.mock.calls[1][1].signal.aborted).toBe(true);
  expect(result.current.state.status).toBe("loading");
  await waitFor(() => expect(result.current.state.status).toBe("ready"));
  await act(async () => { complete(Response.json(["obsolete"])); });
  expect(result.current.state).toEqual({ status: "ready", data: ["second"] });
});

it("does not display a result parsed with a previous schema at the same URL", async () => {
  const replacement = z.array(z.string().min(4));
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json(["old"]))
    .mockResolvedValueOnce(Response.json(["new"]));
  vi.stubGlobal("fetch", fetcher);
  const { result, rerender } = renderHook(schema => useModuleRead("/list", schema), { initialProps: rows });
  await waitFor(() => expect(result.current.state.status).toBe("ready"));
  rerender(replacement);
  expect(result.current.state.status).toBe("loading");
  await waitFor(() => expect(result.current.state.status).toBe("unavailable"));
});
