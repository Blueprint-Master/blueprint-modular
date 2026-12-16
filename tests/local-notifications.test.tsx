// @vitest-environment jsdom
import { ToastProvider, useToast } from "../components/bpm/Toast";
import { NotificationHistoryProvider as LegacyProvider, useNotificationHistory as legacyHistory } from "../frontend/contexts/NotificationHistoryContext";
import React, { StrictMode } from "react";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { NotificationHistoryProvider, useNotificationHistory } from "../contexts/NotificationHistoryContext";
import { getNotificationLevel as legacyLevel } from "../frontend/utils/notificationLevels";
import { getNotificationLevel } from "../lib/notificationLevels";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it("emits exactly once per accepted notification in a StrictMode batch", () => {
  const onToast = vi.fn();
  const { result } = renderHook(useNotificationHistory, {
    wrapper: ({ children }) => <StrictMode><NotificationHistoryProvider>{children}</NotificationHistoryProvider></StrictMode>,
  });
  window.addEventListener("bpm-notification-toast", onToast);
  try {
    act(() => {
      for (const message of ["One", "Two", "Two"]) result.current.addNotification({ message });
    });
    expect(result.current.notifications.map(n => n.message)).toEqual(["Two", "One"]);
    expect(JSON.parse(localStorage.getItem("notification_history")!)).toEqual(result.current.notifications);
    expect(onToast).toHaveBeenCalledTimes(2);
    expect(onToast.mock.calls.map(([event]) => event.detail.id)).toEqual(result.current.notifications.map(n => n.id).reverse());
  } finally {
    window.removeEventListener("bpm-notification-toast", onToast);
  }
});

it("does not suppress a current error on clock rollback", () => {
  const item = { type: "error", message: "Failed", title: null, pageName: null };
  localStorage.setItem("notification_history", JSON.stringify([{ ...item, id: 1, timestamp: "2099-01-01T00:00:00Z" }]));
  const { result } = renderHook(useNotificationHistory, { wrapper: NotificationHistoryProvider });
  act(() => result.current.addNotification(item));
  expect(result.current.notifications).toHaveLength(2);
});

it.each([
  ["warning", "Avatar supprimé", 2], ["info", "", 3], ["success", "", 2], ["warning", "", 2], ["error", "", 1],
  ["success", "Paramètre sauvegardé", 3], ["error", "Paramètre sauvegardé", 1],
  ["error", "Avatar supprimé", 1], ["error", "Logo sauvegardé", 1],
] as const)("prioritizes %s with title '%s'", (type, title, expected) => {
  expect(legacyLevel({ type, title })).toBe(expected);
  expect(getNotificationLevel({ type, title })).toBe(expected);
});

it("keeps the legacy history ordered during a batch and does not suppress after clock rollback", () => {
  localStorage.setItem("notification_history", JSON.stringify([{
    message: "Failed", type: "error", id: 1, title: null, pageName: null, timestamp: "2099-01-01T00:00:00Z",
  }]));
  const { result } = renderHook(() => legacyHistory() as ReturnType<typeof useNotificationHistory>, {
    wrapper: ({ children }) => <LegacyProvider>{children}</LegacyProvider>,
  });
  act(() => {
    result.current.addNotification({ message: "Failed", type: "error" });
    result.current.addNotification({ message: "New" });
    result.current.addNotification({ message: "New" });
  });
  expect(result.current.notifications.map(n => n.message)).toEqual(["New", "Failed", "Failed"]);
  act(() => {
    result.current.clearHistory();
    result.current.addNotification({ message: "Only" });
  });
  expect(result.current.notifications.map(n => n.message)).toEqual(["Only"]);
});

it("keeps separate toast deadlines for two messages created in the same millisecond", () => {
  vi.useFakeTimers();
  try {
    const { result } = renderHook(useToast, {
      wrapper: ({ children }) => <StrictMode><NotificationHistoryProvider>
        <ToastProvider>{children}</ToastProvider>
      </NotificationHistoryProvider></StrictMode>,
    });
    act(() => {
      result.current.showToast("Short", "info", 100);
      result.current.showToast("Long", "error", 500);
      result.current.showToast("Long", "error", 500);
    });
    const messages = () => Array.from(document.querySelectorAll(".bpm-toast-message"), e => e.textContent);
    expect(messages()).toEqual(["Short", "Long"]);
    act(() => { vi.advanceTimersByTime(150); });
    expect(messages()).toEqual(["Long"]);
    act(() => { vi.advanceTimersByTime(350); });
    expect(messages()).toEqual([]);
  } finally {
    vi.useRealTimers();
  }
});
