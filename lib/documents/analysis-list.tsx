"use client";

import { useCallback, useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n/LocaleProvider";
import { Button } from "@/components/bpm";

type Failure = "session" | "access" | "unavailable";
type Result<T> = { url: string; rows: T[]; failure: Failure | null };

export function hasIdentity(row: unknown, name: string, status: string, allowed: string[]) {
  if (!row || typeof row !== "object") return false;
  const data = row as Record<string, unknown>;
  return typeof data.id === "string" && /^[\w-]+$/.test(data.id) &&
    typeof data[name] === "string" && data[name].trim().length > 0 &&
    typeof data[status] === "string" && allowed.includes(data[status]);
}

// Only a successful list response can establish an empty collection.
// Scope both results and polling to the active filter, with one GET at a time.
export function useAnalysisList<T>(
  url: string,
  decode: (row: unknown) => T,
  pending?: (row: T) => boolean,
) {
  const [result, setResult] = useState<Result<T> | null>(null);
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => {
    setResult(null);
    setRevision(n => n + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setTimeout>;
    async function read() {
      let failure: Failure = "unavailable";
      try {
        const response = await fetch(url, { credentials: "include", signal, cache: "no-store" });
        if (response.status === 401) failure = "session";
        if (response.status === 403) failure = "access";
        if (response.status !== 200 || response.redirected) throw new Error("List unavailable");
        const data: unknown = await response.json();
        if (!Array.isArray(data)) throw new Error("Invalid list");
        const rows = data.map(decode);
        if (signal.aborted) return;
        setResult({ url, rows, failure: null });
        if (pending && rows.some(pending)) timer = setTimeout(read, 3000);
      } catch {
        if (!signal.aborted) setResult({ url, rows: [], failure });
      }
    }
    void read();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [url, revision, decode, pending]);

  const current = result?.url === url ? result : null;
  return { rows: current?.rows ?? [], loading: !current, failure: current?.failure, refresh };
}

const labels = {
  fr: {
    session: "Connectez-vous pour consulter cette liste.",
    access: "Vous n’avez pas accès à cette liste.",
    unavailable: "Impossible de charger la liste.",
    retry: "Réessayer",
  },
  en: {
    session: "Sign in to view this list.",
    access: "You do not have access to this list.",
    unavailable: "Could not load the list.",
    retry: "Retry",
  },
};

export function ListFailure({ failure, retry }: { failure: Failure; retry: () => void }) {
  const { locale } = useI18n();
  const t = labels[locale];
  return (
    <div className="flex flex-wrap items-center gap-3 py-4">
      <p role="alert">{t[failure]}</p>
      <Button variant="secondary" onClick={retry}>{t.retry}</Button>
    </div>
  );
}
