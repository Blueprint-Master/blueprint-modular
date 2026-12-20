"use client";

import React, { useState } from "react";

export type PLCProtocol = "modbus-tcp" | "opc-ua" | "mqtt" | "ethernet-ip";
export interface PLCConfiguration {
  protocol: PLCProtocol;
  endpoint: string;
  topics: string[];
}
export type PLCConnectorResult = { ok: boolean; message?: string };

/**
 * @component bpm.plcConnector
 * @description Formulaire de configuration de connexion automate industriel (Modbus, OPC UA, MQTT, EtherNet/IP).
 * @example
 * bpm.plcConnector({ className: "my-class" })
 *
 * @param {object} props
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.machineStatus, bpm.sensorGrid, bpm.liveChart
 */
export interface PLCConnectorProps {
  className?: string;
  title?: string;
  initialProtocol?: PLCProtocol;
  initialEndpoint?: string;
  initialTopics?: string[];
  configurationOnly?: boolean;
  onConnect?: (configuration: PLCConfiguration) => Promise<PLCConnectorResult>;
  onTest?: (configuration: PLCConfiguration) => Promise<PLCConnectorResult>;
}

export function PLCConnector({
  className = "",
  title = "Configuration automate",
  initialProtocol = "modbus-tcp",
  initialEndpoint = "192.168.1.10:502",
  initialTopics = ["line1/pressures/*"],
  configurationOnly = true,
  onConnect,
  onTest,
}: PLCConnectorProps) {
  const fieldId = React.useId();
  const [protocol, setProtocol] = useState<PLCProtocol>(initialProtocol);
  const [endpoint, setEndpoint] = useState(initialEndpoint);
  const [topics, setTopics] = useState(initialTopics.join("\n"));
  const [status, setStatus] = useState<"unverified" | "connecting" | "verified" | "connected" | "error">("unverified");
  const [message, setMessage] = useState("");

  const configuration = (): PLCConfiguration => ({
    protocol,
    endpoint: endpoint.trim(),
    topics: topics.split("\n").map((topic) => topic.trim()).filter(Boolean),
  });

  const run = async (
    action: PLCConnectorProps["onConnect"] | PLCConnectorProps["onTest"],
    success: "connected" | "verified",
    missing: string,
  ) => {
    if (!action) {
      setStatus("error");
      setMessage(missing);
      return;
    }
    setStatus("connecting");
    setMessage("");
    try {
      const result = await action(configuration());
      setStatus(result.ok ? success : "error");
      setMessage(result.message ?? "");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Opération impossible");
    }
  };

  const field: React.CSSProperties = {
    boxSizing: "border-box",
    width: "100%",
    padding: "8px 10px",
    borderRadius: "var(--bpm-radius-sm)",
    border: "1px solid var(--bpm-border)",
    background: "var(--bpm-surface)",
    color: "var(--bpm-text-primary)",
    fontSize: "var(--bpm-font-size-base)",
  };

  const statusColor =
    status === "connected" || status === "verified"
      ? "var(--bpm-success-text)"
      : status === "connecting"
        ? "var(--bpm-warning-text)"
        : status === "error"
          ? "var(--bpm-danger-text)"
        : "var(--bpm-text-muted)";

  return (
    <div
      className={className}
      style={{
        border: "1px solid var(--bpm-border)",
        borderRadius: "var(--bpm-radius)",
        padding: 16,
        background: "var(--bpm-surface)",
        maxWidth: 420,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ fontWeight: 700, color: "var(--bpm-text-primary)" }}>{title}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <label htmlFor={fieldId + "-1"} style={{ fontSize: 13, color: "var(--bpm-text-secondary)" }}>Protocole</label>
        <select id={fieldId + "-1"}
          value={protocol}
          onChange={(e) => setProtocol(e.target.value as PLCProtocol)}
          style={field}
        >
          <option value="modbus-tcp">Modbus TCP</option>
          <option value="opc-ua">OPC UA</option>
          <option value="mqtt">MQTT</option>
          <option value="ethernet-ip">EtherNet/IP</option>
        </select>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <label htmlFor={fieldId + "-2"} style={{ fontSize: 13, color: "var(--bpm-text-secondary)" }}>Point de terminaison</label>
        <input id={fieldId + "-2"}
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
          style={field}
          placeholder="hôte:port ou URL"
        />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <label htmlFor={fieldId + "-3"} style={{ fontSize: 13, color: "var(--bpm-text-secondary)" }}>
          Topics / tags (aperçu)
        </label>
        <textarea id={fieldId + "-3"}
          value={topics}
          onChange={(e) => setTopics(e.target.value)}
          rows={3}
          style={{ ...field, resize: "vertical", fontFamily: "inherit" }}
        />
      </div>
      <div style={{ fontSize: 13, color: statusColor }} aria-live="polite">
        État :{" "}
        <strong>
          {status === "connected"
            ? "Connecté"
            : status === "verified"
              ? "Configuration testée"
            : status === "connecting"
              ? "Connexion…"
              : status === "error"
                ? message || "Opération impossible"
                : "Configuration non vérifiée"}
        </strong>
      </div>
      {!configurationOnly ? <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button
          type="button"
          onClick={() => void run(onConnect, "connected", "Aucun adaptateur de connexion configuré")}
          style={{
            padding: "8px 14px",
            borderRadius: "var(--bpm-radius-sm)",
            border: "1px solid var(--bpm-accent)",
            background: "var(--bpm-accent)",
            color: "var(--bpm-accent-contrast)",
            cursor: "pointer",
          }}
        >
          Connecter
        </button>
        <button
          type="button"
          onClick={() => {
            setStatus("unverified");
            setMessage("");
          }}
          style={{
            padding: "8px 14px",
            borderRadius: "var(--bpm-radius-sm)",
            border: "1px solid var(--bpm-border)",
            background: "var(--bpm-bg-secondary)",
            color: "var(--bpm-text-primary)",
            cursor: "pointer",
          }}
        >
          Déconnecter
        </button>
        <button
          type="button"
          onClick={() => void run(onTest, "verified", "Aucun adaptateur de test configuré")}
          style={{
            padding: "8px 14px",
            borderRadius: "var(--bpm-radius-sm)",
            border: "1px solid var(--bpm-border)",
            background: "var(--bpm-surface)",
            color: "var(--bpm-text-primary)",
            cursor: "pointer",
          }}
        >
          Tester
        </button>
      </div> : null}
    </div>
  );
}
