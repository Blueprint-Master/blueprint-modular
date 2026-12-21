"use client";

import React from "react";

/**
 * @component bpm.map
 * @description Repère local sans réseau avec baseLayer false. Le fond OpenStreetMap en iframe reste disponible pour compatibilité historique explicite.
 * @example
 * bpm.map({ lat: 48.8566, lng: 2.3522, height: 300, baseLayer: false })
 *
 * @param {object} props
 * @param {string} [props.iframeSrc] - URL iframe personnalisée. Optionnel.
 * @param {number} [props.lat] - Latitude du centre. Optionnel.
 * @param {number} [props.lng] - Longitude du centre. Optionnel.
 * @param {boolean} [props.baseLayer=true] - Fond OpenStreetMap historique. Passer false pour un rendu local sans réseau. Optionnel.
 * @param {number|string} [props.width="100%"] - Largeur. Optionnel.
 * @param {number|string} [props.height=400] - Hauteur. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles. Optionnel.
 *
 * @associated bpm.mapView, bpm.gps
 * @parent bpm.card, bpm.container, bpm.modal
 * @forbidden Ne pas déduire une précision ou une provenance des coordonnées fournies
 */
export interface MapProps {
  iframeSrc?: string;
  lat?: number;
  lng?: number;
  /** Afficher le fond OpenStreetMap historique. Passer false pour un repère local sans réseau. */
  baseLayer?: boolean;
  width?: number | string;
  height?: number | string;
  className?: string;
}

export function Map(p: MapProps) {
  const { iframeSrc, lat, lng, baseLayer = true, width = "100%", height = 400, className = "" } = p;
  const w = typeof width === "number" ? width + "px" : width;
  const h = typeof height === "number" ? height + "px" : height;
  const coordinate = Number.isFinite(lat) && Number.isFinite(lng) &&
    Math.abs(lat as number) <= 90 && Math.abs(lng as number) <= 180;

  if (!baseLayer) {
    if (!coordinate) {
      return (
        <div role="status" className={`bpm-map bpm-map-local ${className}`.trim()}>
          Coordonnées locales requises
        </div>
      );
    }
    return (
      <figure
        className={`bpm-map bpm-map-local ${className}`.trim()}
        data-base-layer="none"
        style={{
          width: w,
          height: h,
          margin: 0,
          position: "relative",
          overflow: "hidden",
          border: "1px solid var(--bpm-border)",
          borderRadius: "var(--bpm-radius)",
          backgroundColor: "var(--bpm-bg-secondary)",
          backgroundImage:
            "linear-gradient(var(--bpm-border) 1px, transparent 1px), linear-gradient(90deg, var(--bpm-border) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
        aria-label={`Repère local ${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}, sans fond de carte`}
      >
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 18,
            height: 18,
            borderRadius: "50% 50% 50% 0",
            background: "var(--bpm-accent)",
            transform: "translate(-50%, -80%) rotate(-45deg)",
            boxShadow: "0 2px 6px rgb(0 0 0 / .25)",
          }}
        />
        <figcaption
          style={{
            position: "absolute",
            left: 12,
            bottom: 12,
            padding: "6px 9px",
            borderRadius: "var(--bpm-radius-sm)",
            background: "var(--bpm-surface)",
            color: "var(--bpm-text-primary)",
            fontSize: "var(--bpm-font-size-sm)",
          }}
        >
          {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)} · sans fond
        </figcaption>
      </figure>
    );
  }
  const src = iframeSrc ?? (lat != null && lng != null
    ? "https://www.openstreetmap.org/export/embed.html?bbox=" + (lng - 0.01) + "," + (lat - 0.01) + "," + (lng + 0.01) + "," + (lat + 0.01) + "&layer=mapnik"
    : "https://www.openstreetmap.org/export/embed.html?bbox=-0.2%2C43.5%2C0.2%2C43.7&layer=mapnik");

  return (
    <iframe
      src={src}
      title="Carte"
      className={"bpm-map border-0 rounded-lg " + className}
      style={{ width: w, height: h, background: "var(--bpm-bg-secondary)" }}
    />
  );
}
