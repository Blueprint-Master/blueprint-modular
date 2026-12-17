import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { bpm } from "../src/essentials";
import { OfflineIndicator } from "../../../components/bpm/OfflineIndicator";
import { getQueueSize, sync } from "../../../lib/offline";

vi.mock("../../../lib/offline", () => ({
  getQueueSize: vi.fn(async () => 1),
  sync: vi.fn(async () => undefined),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

const setNetwork = () => vi.spyOn(window.navigator, "onLine", "get");

it("abstains during server rendering, including when a browser global is present", () => {
  const read = setNetwork().mockReturnValue(true);
  const html = renderToString(bpm.offlineIndicator({ signal: "en" }));
  expect(html).toContain('data-network="unknown"');
  expect(html).toContain("Unknown status");
  expect(read).not.toHaveBeenCalled();
});

it("rereads the browser hint after a change or restored page and ignores contradictory events", () => {
  const read = setNetwork().mockReturnValue(false);
  const view = render(bpm.offlineIndicator({ signal: "fr" }));
  const status = screen.getByRole("status");
  expect(status).toHaveAttribute("data-network", "offline");
  expect(status).toHaveTextContent("Navigateur · Hors ligne");
  fireEvent(window, new Event("online"));
  expect(status).toHaveAttribute("data-network", "offline");
  read.mockReturnValue(true);
  fireEvent(window, new Event("online"));
  expect(status).toHaveTextContent("Navigateur · En ligne");
  expect(status).toHaveTextContent("Accès au service non vérifié.");
  read.mockReturnValue(false);
  fireEvent(window, new Event("pageshow"));
  expect(status).toHaveAttribute("data-network", "offline");
  view.unmount();
  read.mockClear();
  for (const event of ["online", "offline", "pageshow"]) fireEvent(window, new Event(event));
  expect(read).not.toHaveBeenCalled();
});

it("abstains on missing, malformed or inaccessible browser state", () => {
  const read = setNetwork().mockImplementation(() => { throw Error("Unavailable"); });
  render(<OfflineIndicator signal="en" />);
  const status = screen.getByRole("status");
  expect(status).toHaveTextContent("Browser · Unknown status");
  for (const bad of [null, 0, 1, "false", {}, undefined]) {
    read.mockReturnValue(bad as boolean);
    fireEvent(window, new Event("offline"));
    expect(status).toHaveAttribute("data-network", "unknown");
  }
  read.mockReturnValue(true);
  fireEvent(window, new Event("online"));
  expect(status).toHaveTextContent("Browser · Online");
  expect(status).toHaveTextContent("Service access not verified.");
  expect(screen.queryByRole("button")).toBeNull();
  expect(getQueueSize).not.toHaveBeenCalled();
  expect(sync).not.toHaveBeenCalled();
});

it("retains the original demo and live queue when signal is omitted", async () => {
  setNetwork().mockReturnValue(true);
  const view = render(<OfflineIndicator demo />);
  expect(screen.getByText("0 entrée en attente (démo)")).toBeInTheDocument();
  expect(getQueueSize).not.toHaveBeenCalled();
  view.rerender(<OfflineIndicator />);
  fireEvent.click(await screen.findByRole("button", { name: "Synchroniser" }));
  expect(sync).toHaveBeenCalledTimes(1);
  view.rerender(<OfflineIndicator signal="fr" />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByRole("status")).toHaveAttribute("data-network", "online");
});
