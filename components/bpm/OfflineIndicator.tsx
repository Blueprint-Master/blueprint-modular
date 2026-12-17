"use client";

import React, { useEffect, useState } from "react";
import { OfflineSignal } from "./OfflineSignal";
import { getQueueSize, sync } from "@/lib/offline";

/**
 * @component bpm.offlineIndicator
 * @description Indicateur de statut hors ligne avec compteur de requêtes en attente et bouton de synchronisation.
 * @example
 * bpm.offlineIndicator({ demo: false })
 *
 * @param {object} props
 * @param {boolean} [props.demo=false] - Mode démo pour afficher le composant même sans file. Optionnel.
 *
 * @associated bpm.toast, bpm.statusBox
 */
export interface OfflineIndicatorProps {
  /** Affiche le composant même sans file (pour démo / page composants). */
  demo?: boolean;
  /** Afficher uniquement l’indication du navigateur dans la langue choisie, sans accéder à la file. */
  signal?: "fr" | "en";
}

export function OfflineIndicator({ demo, signal }: OfflineIndicatorProps) {
  return signal !== undefined
    ? <OfflineSignal locale={signal} />
    : <OfflineQueueIndicator demo={demo} />;
}

function subscribeNetwork(update: () => void) {
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
  };
}
const browserOnline = () => navigator.onLine;
const assumeOnline = () => true;
const noSubscription = () => () => {};

function OfflineQueueIndicator({ demo = false }: OfflineIndicatorProps) {
  const online = React.useSyncExternalStore(
    demo ? noSubscription : subscribeNetwork, demo ? assumeOnline : browserOnline, assumeOnline,
  );
  const [queueSize, setQueueSize] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (demo) return;
    const updateQueue = async () => setQueueSize(await getQueueSize());
    updateQueue();

    window.addEventListener("online", updateQueue);
    const interval = setInterval(updateQueue, 10_000);

    return () => {
      window.removeEventListener("online", updateQueue);
      clearInterval(interval);
    };
  }, [demo]);

  const handleSync = async () => {
    setSyncing(true);
    await sync();
    setQueueSize(await getQueueSize());
    setSyncing(false);
  };

  if (!demo && online && queueSize === 0) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "4px 10px",
        borderRadius: "var(--bpm-radius)",
        background: online ? "var(--bpm-surface)" : "var(--bpm-warning-soft)",
        border: "1px solid",
        borderColor: online ? "var(--bpm-border)" : "var(--bpm-warning)",
        fontSize: "var(--bpm-font-size-sm)",
        color: online ? "var(--bpm-text-muted)" : "var(--bpm-warning-text)",
      }}
    >
      <span>{online ? "🔄" : "⚠️"}</span>
      <span>
        {online
          ? `${queueSize} entrée${queueSize > 1 ? "s" : ""} en attente${demo ? " (démo)" : ""}`
          : `Hors ligne — ${queueSize} entrée${queueSize > 1 ? "s" : ""} en attente`}
      </span>
      {online && queueSize > 0 && !demo && (
        <button
          type="button"
          onClick={handleSync}
          disabled={syncing}
          style={{
            padding: "2px 8px",
            borderRadius: "var(--bpm-radius-sm)",
            border: "1px solid var(--bpm-border)",
            background: "var(--bpm-bg-secondary)",
            cursor: syncing ? "not-allowed" : "pointer",
            fontSize: "var(--bpm-font-size-sm)",
          }}
        >
          {syncing ? "Sync…" : "Synchroniser"}
        </button>
      )}
    </div>
  );
}
