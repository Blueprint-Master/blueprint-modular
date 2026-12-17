"use client";

import React, { useSyncExternalStore } from "react";
import { useBpmLocale, type BpmLocale } from "./i18n";

const labels = {
  fr: {
    online: "Navigateur · En ligne",
    offline: "Navigateur · Hors ligne",
    unknown: "Navigateur · État inconnu",
    scope: "Accès au service non vérifié.",
  },
  en: {
    online: "Browser · Online",
    offline: "Browser · Offline",
    unknown: "Browser · Unknown status",
    scope: "Service access not verified.",
  },
} as const;

const unknown = () => "unknown" as const;

function readSignal() {
  try {
    const value = window.navigator.onLine;
    return value === true ? "online" : value === false ? "offline" : unknown();
  } catch {
    return unknown();
  }
}

function subscribe(update: () => void) {
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  window.addEventListener("pageshow", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
    window.removeEventListener("pageshow", update);
  };
}

/** Browser hint only. This renderer has no access to the application queue. */
export function OfflineSignal({ locale }: { locale?: BpmLocale }) {
  const language = useBpmLocale();
  const t = labels[locale === "en" || locale === "fr" ? locale : language];
  const signal = useSyncExternalStore(subscribe, readSignal, unknown);
  return (
    <div role="status" aria-atomic="true" data-network={signal}>
      <strong>{t[signal]}</strong>
      <div>{t.scope}</div>
    </div>
  );
}
