"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.syncStatus
 * @description Préciser si les données sont locales, en attente, en cours, synchronisées ou en erreur.
 * @example
 * bpm.syncStatus({state:"local"})
 * @associated bpm.offlineIndicator
 */
export interface SyncStatusProps {
  state: "local" | "queued" | "syncing" | "synced" | "failed";
  onRetry?: () => void;
}

export function SyncStatus(p: SyncStatusProps) {
  const en = useBpmLocale() === "en";

  const labels = en
    ? {
        local: "On this device",
        queued: "Waiting to sync",
        syncing: "Syncing…",
        synced: "Synced",
        failed: "Sync failed",
      }
    : {
        local: "Sur cet appareil",
        queued: "En attente de synchronisation",
        syncing: "Synchronisation…",
        synced: "Synchronisé",
        failed: "Échec de synchronisation",
      };
  return (
    <div className="bpm-portable">
      <span role="status">{labels[p.state]}</span>
      {p.state === "failed" && p.onRetry && (
        <button type="button" onClick={p.onRetry}>
          {en ? "Retry" : "Réessayer"}
        </button>
      )}
    </div>
  );
}
