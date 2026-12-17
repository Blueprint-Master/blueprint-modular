"use client";

import { useEffect, useMemo, useState } from "react";
import type { ZodType } from "zod";

type ReadState<T> =
  | { status: "loading" | "signIn" | "forbidden" | "unavailable" }
  | { status: "ready"; data: T };

/** A read belongs to one URL and attempt. Never present prior rows under a new filter. */
export function useModuleRead<T>(url: string, schema: ZodType<T>) {
  const [attempt, setAttempt] = useState(0);
  // A → B → A must never briefly reuse the first response.
  const request = useMemo(() => ({ url, schema, attempt }), [url, schema, attempt]);
  const [result, setResult] = useState<{
    request: typeof request; state: ReadState<T>;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const { url, schema } = request;
    const { signal } = controller;
    const finish = (state: ReadState<T>) => {
      if (!signal.aborted) setResult({ request, state });
    };
    async function read() {
      try {
        const response = await fetch(url, { credentials: "include", signal });
        if (response.status === 401) return finish({ status: "signIn" });
        if (response.status === 403) return finish({ status: "forbidden" });
        if (!response.ok) return finish({ status: "unavailable" });
        const parsed = schema.safeParse(await response.json());
        if (!parsed.success) return finish({ status: "unavailable" });
        finish({ status: "ready", data: parsed.data });
      } catch {
        finish({ status: "unavailable" });
      }
    }
    void read();
    return () => controller.abort();
  }, [request]);

  const state: ReadState<T> = result?.request === request
    ? result.state : { status: "loading" };
  return { state, reload: () => setAttempt(n => n + 1) };
}
