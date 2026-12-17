"use client";
import React from "react";
import { useBpmLocale } from "./i18n";
import { SceneFrame, sceneControl } from "./scene-ui";

export interface AirportFlight {
  id: string;
  flightNumber: string;
  destination: string;
  /** Display string supplied with the intended airport timezone; no implicit conversion. */
  scheduledTime: string;
  expectedTime?: string;
  gate?: string;
  status?: string;
  statusColor?: string;
  airline?: string;
  direction?: "departure" | "arrival";
}
export interface AirportBoardProps {
  flights?: AirportFlight[];
  title?: string;
  timezoneLabel?: string;
  direction?: "all" | "departure" | "arrival";
  searchable?: boolean;
  onFlightSelect?: (flight: AirportFlight) => void;
  renderStatus?: (flight: AirportFlight) => React.ReactNode;
  className?: string;
}

/**
 * @component bpm.airportBoard
 * @description Tableau d'aéroport des départs et arrivées avec recherche, horaire prévu/estimé, porte, compagnie et statut libre ; données et fuseau horaire fournis par l'application.
 * @param {object} props - flights dans l'ordre d'affichage voulu ; renderStatus permet des états de vol propres au domaine.
 * @example bpm.airportBoard({ timezoneLabel: "Heure locale · Europe/Paris", flights: [{ id: "demo", flightNumber: "DEMO 42", destination: "Lisbonne", scheduledTime: "14:20", gate: "B12", status: "Embarquement", direction: "departure" }] })
 * @associated bpm.flightMap, bpm.seatMap, bpm.timeline
 */
const filled = (s: unknown): s is string => typeof s === "string" && s.trim().length > 0;
const fold = (s: string) => s.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function AirportBoard({ flights = [], title, timezoneLabel,
  direction = "all", searchable = true, onFlightSelect, renderStatus, className }: AirportBoardProps) {
  const [query, setQuery] = React.useState("");
  const en = useBpmLocale() === "en";
  const heading = title ?? (en ? "Flight board" : "Tableau des vols");
  const invalid = <p role="alert">{en ? "Invalid flight data." : "Données de vol invalides."}</p>;
  if (!Array.isArray(flights) || !["all", "arrival", "departure"].includes(direction)) return invalid;

  // Count before filtering. A malformed twin can still contradict a selectable flight.
  const counts = new Map<string, number>();
  for (const f of flights) {
    if (filled(f?.id)) counts.set(f.id, (counts.get(f.id) ?? 0) + 1);
  }
  const valid = flights.filter(f => f && counts.get(f.id) === 1 &&
    [f.flightNumber, f.destination, f.scheduledTime].every(filled) &&
    [f.airline, f.expectedTime, f.gate, f.status, f.statusColor].every(s => s === undefined || typeof s === "string") &&
    (f.direction === undefined || f.direction === "departure" || f.direction === "arrival"));
  if (flights.length && !valid.length) return invalid;
  const term = fold(query);
  const matching = valid.filter(f => (direction === "all" || f.direction === direction) &&
    (!searchable || !term || [f.flightNumber, f.destination, f.airline ?? ""].some(s => fold(s).includes(term))));
  const cells: React.CSSProperties = { padding: "14px 12px", textAlign: "left", borderBottom: "1px solid var(--bpm-border, #334155)" };
  const labels = en ? ["Scheduled", "Flight", "Destination / origin", "Gate", "Status"]
    : ["Horaire", "Vol", "Destination / provenance", "Porte", "Statut"];
  const rejected = flights.length - valid.length;
  return <SceneFrame title={heading} subtitle={timezoneLabel ?? (en ? "Supplied times" : "Horaires fournis")}
    className={className} controls={searchable &&
    <input aria-label={en ? "Search flights" : "Rechercher un vol"} type="search" value={query}
      onChange={event => setQuery(event.target.value)} placeholder={en ? "Flight or city" : "Vol ou ville"}
      style={{ ...sceneControl, boxSizing: "border-box", minWidth: 0, width: 220 }} />}
    footer={rejected ? <div role="status">{rejected} {en ? "invalid or duplicate flight(s)." : "vol(s) invalide(s) ou dupliqué(s)."}</div> : undefined}>
    <div tabIndex={0} role="region" aria-label={en ? "Scrollable flight board" : "Tableau des vols défilable"}
      style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, minWidth: 590 }}>
        <caption style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>{heading}</caption>
        <thead><tr>{labels.map(label => <th key={label} scope="col" style={{ ...cells, fontSize: 11,
          letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--bpm-text-secondary, #94a3b8)" }}>{label}</th>)}</tr></thead>
        <tbody>{matching.map(flight => <tr key={flight.id}>
          <td style={{ ...cells, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{flight.scheduledTime}
            {filled(flight.expectedTime) && <div style={{ fontSize: 12 }}>{en ? "Expected " : "Estimé "}{flight.expectedTime}</div>}</td>
          <td style={cells}>{onFlightSelect ? <button type="button" style={sceneControl} onClick={() => onFlightSelect(flight)}>{flight.flightNumber}</button> : <strong>{flight.flightNumber}</strong>}
            {flight.airline && <div style={{ fontSize: 11, marginTop: 5 }}>{flight.airline}</div>}</td>
          <td style={cells}>{flight.direction && <div style={{ fontSize: 12 }}>
            {flight.direction === "arrival" ? (en ? "Arrival" : "Arrivée") : (en ? "Departure" : "Départ")}</div>}{flight.destination}</td>
          <td style={cells}>{filled(flight.gate) ? flight.gate : "—"}</td>
          <td style={cells}>{renderStatus ? renderStatus(flight) : <span style={{ color: flight.statusColor ?? "var(--bpm-text-primary, #e2e8f0)" }}>
            {filled(flight.status) ? flight.status : en ? "Not provided" : "Non renseigné"}</span>}</td>
        </tr>)}</tbody>
      </table>
    </div>
    {!matching.length && <div role="status" style={{ padding: 20 }}>{en ? "No matching flights." : "Aucun vol pour cette sélection."}</div>}
  </SceneFrame>;
}
