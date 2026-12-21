"use client";

import React, { useState, useCallback, useEffect } from "react";


/** Carte Leaflet chargée côté client uniquement (évite erreurs SSR). */
const LeafletMap = React.lazy(() => import("./GpsMap").then(({ GpsMap }) => ({ default: GpsMap })));

/** État du cycle de vie de la géolocalisation. */
export type GpsStatus = "idle" | "loading" | "success" | "error";

export interface GpsCoordinates {
  lat: number;
  lng: number;
  accuracy?: number;
}

/**
 * @component bpm.gps
 * @description Affichage local d'une position fournie, ou géolocalisation explicite si elle est autorisée.
 */
export interface GpsProps {
  /** Titre affiché au-dessus du bloc. */
  label?: string;
  /** Afficher une carte Leaflet. Default: true. */
  showMap?: boolean;
  /** Callback appelé quand la position est obtenue (mode display). */
  onLocation?: (coords: { lat: number; lng: number; accuracy: number }) => void;
  /** Position déjà fournie par l'appelant. Elle n'est ni mesurée ni vérifiée. */
  providedLocation?: GpsCoordinates | null;
  /** Autoriser le bouton qui demande la géolocalisation au navigateur. Default: true. */
  allowGeolocation?: boolean;
  /** Hauteur de la carte en px. Default: 300. */
  height?: number;
  /** Classes CSS additionnelles. */
  className?: string;
  /** Mode : 'display' = affichage position, 'picker' = sélection d'un point sur la carte. Default: 'display'. */
  mode?: "display" | "picker";
  /** Position courante (mode picker). */
  value?: { lat: number; lng: number } | null;
  /** Callback à chaque déplacement du marker ou clic sur la carte (mode picker). */
  onChange?: (coords: { lat: number; lng: number }) => void;
}

const DEFAULT_CENTER = { lat: 48.8566, lng: 2.3522 };

/**
 * @component bpm.gps
 * @description Affiche une position déjà fournie sans la vérifier. Le chemin historique de géolocalisation et la carte restent disponibles seulement si l'appelant les autorise explicitement.
 * @example
 * // Position fournie : aucune permission ni carte
 * bpm.gps({
 *   label: "Point fourni",
 *   providedLocation: { lat: 48.8566, lng: 2.3522, accuracy: 18 },
 *   allowGeolocation: false,
 *   showMap: false,
 * })
 *
 * @example
 * // Mode historique : sélection contrôlée d'un point sur la carte
 * const [point, setPoint] = useState<{ lat: number; lng: number } | null>(null);
 * bpm.gps({
 *   mode: "picker",
 *   value: point,
 *   onChange: setPoint,
 *   height: 400,
 * })
 *
 * @param {object} props
 * @param {string} [props.label] - Titre affiché au-dessus du bloc. Optionnel.
 * @param {boolean} [props.showMap=true] - Affiche la carte Leaflet sous les contrôles. Optionnel.
 * @param {function} [props.onLocation] - Callback appelé en mode `display` quand la position du navigateur est obtenue. Reçoit `{ lat, lng, accuracy }`. Optionnel.
 * @param {number} [props.height=300] - Hauteur de la carte en pixels. Optionnel.
 * @param {string} [props.className=""] - Classes CSS additionnelles appliquées au conteneur racine. Optionnel.
 * @param {"display"|"picker"} [props.mode="display"] - Mode du composant : `display` pour afficher la position courante, `picker` pour sélectionner un point. Optionnel.
 * @param {{lat:number,lng:number}|null} [props.value=null] - Position courante en mode `picker` (composant contrôlé). Optionnel.
 * @param {function} [props.onChange] - Callback appelé en mode `picker` à chaque clic sur la carte ou déplacement du marqueur. Reçoit `{ lat, lng }`. Optionnel.
 *
 * @note SSR-safe : la carte Leaflet est chargée dynamiquement après le montage côté client. L'accès à `navigator.geolocation` est encapsulé dans un handler utilisateur et supprimé de l'interface quand `allowGeolocation` vaut false.
 * @note Permission requise : le navigateur demande l'autorisation à l'utilisateur lors du premier clic sur « Localiser ». En cas de refus (code 1), le statut passe à `error` avec le message « Autorisation refusée ».
 *
 * @parent bpm.card, bpm.panel, bpm.modal
 * @associated bpm.mapView, bpm.geofence, bpm.routePlanner, bpm.addressInput
 */
export function Gps({
  label,
  showMap = true,
  onLocation,
  height = 300,
  className = "",
  mode = "display",
  value = null,
  onChange,
  providedLocation = null,
  allowGeolocation = true,
}: GpsProps) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [status, setStatus] = useState<GpsStatus>("idle");
  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const supplied = providedLocation && Number.isFinite(providedLocation.lat) && Number.isFinite(providedLocation.lng)
    ? providedLocation
    : null;
  const displayCoords = coords ?? supplied;
  const pickerCoords = value ?? (mode === "picker" ? supplied : displayCoords);

  const locate = useCallback(() => {
    if (!allowGeolocation) {
      setErrorMessage("Géolocalisation désactivée");
      setStatus("error");
      return;
    }
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setErrorMessage("Géolocalisation non disponible");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setErrorMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy ?? 0,
        };
        setCoords(c);
        setStatus("success");
        onLocation?.(c);
        if (mode === "picker") onChange?.({ lat: c.lat, lng: c.lng });
      },
      (err) => {
        setErrorMessage(
          err.code === 1
            ? "Autorisation refusée"
            : err.message || "Impossible d'obtenir la position"
        );
        setStatus("error");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [allowGeolocation, onLocation, mode, onChange]);

  const handlePickerChange = useCallback(
    (lat: number, lng: number) => {
      onChange?.({ lat, lng });
    },
    [onChange]
  );

  return (
    <div
      className={`bpm-gps ${className}`.trim()}
      style={{
        border: "1px solid var(--bpm-border)",
        borderRadius: "var(--bpm-radius)",
        overflow: "hidden",
        background: "var(--bpm-bg-primary)",
      }}
    >
      {label && (
        <div
          className="bpm-gps-label"
          style={{
            padding: "8px 12px",
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "var(--bpm-text-primary)",
          }}
        >
          {label}
        </div>
      )}
      <div style={{ padding: 12 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: showMap ? 8 : 0 }}>
          {allowGeolocation && (mode === "display" || mode === "picker") && (
            <button
              type="button"
              onClick={locate}
              disabled={status === "loading"}
              style={{
                padding: "8px 16px",
                borderRadius: "var(--bpm-radius)",
                border: "none",
                background: "var(--bpm-accent)",
                color: "var(--bpm-accent-contrast)",
                fontSize: "0.875rem",
                fontWeight: 500,
                cursor: status === "loading" ? "wait" : "pointer",
              }}
            >
              {status === "loading"
                ? "Localisation…"
                : mode === "picker"
                ? "Ma position"
                : "Localiser"}
            </button>
          )}
          {mode === "display" && supplied && !coords && (
            <div style={{ display: "grid", gap: 2 }}>
              <p style={{ margin: 0, fontSize: "0.75rem", color: "var(--bpm-text-secondary)" }}>
                Position fournie · non vérifiée
              </p>
              <p className="bpm-caption" style={{ margin: 0, fontSize: "0.875rem", color: "var(--bpm-text-secondary)" }}>
                {supplied.lat.toFixed(6)}, {supplied.lng.toFixed(6)}
                {Number.isFinite(supplied.accuracy) ? ` (±${Math.round(supplied.accuracy as number)} m déclarés)` : ""}
              </p>
            </div>
          )}
          {mode === "display" && status === "success" && coords && (
            <p
              className="bpm-caption"
              style={{
                margin: 0,
                fontSize: "0.875rem",
                color: "var(--bpm-text-secondary)",
              }}
            >
              {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)} (±{Math.round(coords.accuracy)} m)
            </p>
          )}
          {mode === "display" && status === "error" && errorMessage && (
            <p style={{ margin: 0, fontSize: "var(--bpm-font-size-sm)", color: "var(--bpm-error)" }}>
              {errorMessage}
            </p>
          )}
        </div>
        {showMap && mounted && (
          <div style={{ width: "100%", height: height, borderRadius: "var(--bpm-radius)", overflow: "hidden" }}>
            <React.Suspense fallback={null}>
            <LeafletMap
              mode={mode}
              center={
                mode === "picker" && pickerCoords
                  ? { lat: pickerCoords.lat, lng: pickerCoords.lng }
                  : displayCoords
                  ? { lat: displayCoords.lat, lng: displayCoords.lng }
                  : DEFAULT_CENTER
              }
              markerPosition={
                mode === "picker" && pickerCoords
                  ? pickerCoords
                  : displayCoords
                  ? { lat: displayCoords.lat, lng: displayCoords.lng }
                  : null
              }
              onMarkerChange={handlePickerChange}
              onMapClick={mode === "picker" ? handlePickerChange : undefined}
              height={height}
            />
            </React.Suspense>
          </div>
        )}
      </div>
    </div>
  );
}
