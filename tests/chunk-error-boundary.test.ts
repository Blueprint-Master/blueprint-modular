import { notFound, redirect } from "next/navigation";
import { describe, expect, it } from "vitest";
import { ChunkErrorBoundary } from "@/components/ChunkErrorBoundary";

const thrownBy = (act: () => void) => { try { act(); } catch (error) { return error; } };

describe("ChunkErrorBoundary", () => {
  it("laisse passer une page introuvable et une redirection", () => {
    for (const error of [thrownBy(() => notFound()), thrownBy(() => redirect("/"))]) {
      expect(error).toBeDefined();
      expect(thrownBy(() => ChunkErrorBoundary.getDerivedStateFromError(error))).toBe(error);
    }
  });

  it("retient toujours une vraie panne", () => {
    expect(ChunkErrorBoundary.getDerivedStateFromError(new Error("x"))).toEqual({ hasError: true, isChunkError: false });
    expect(ChunkErrorBoundary.getDerivedStateFromError(new Error("Loading chunk 12 failed"))).toEqual({ hasError: true, isChunkError: true });
  });
});
