"use client";
import React from "react";
import { useBpmLocale } from "./i18n";

/**
 * @component bpm.worldClock
 * @description Afficher un instant dans plusieurs fuseaux horaires avec le jour local.
 * @example
 * bpm.worldClock({instant:1735689600000,cities:[{name:"Paris",zone:"Europe/Paris"}]})
 * @associated bpm.timeInput
 */
export interface WorldClockProps {
  instant: number;
  cities: { name: string; zone: string }[];
}

export function WorldClock(p: WorldClockProps) {
  const en = useBpmLocale() === "en";

  const when = new Date(p.instant),
    valid = Number.isFinite(p.instant) && Number.isFinite(when.getTime());
  return (
    <dl className="bpm-portable bpm-worldclock">
      {p.cities.map((c, j) => {
        let label = "";
        try {
          if (valid && c.zone.trim())
            label = new Intl.DateTimeFormat(en ? "en-GB" : "fr-FR", {
              timeZone: c.zone,
              weekday: "short",
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
              hourCycle: "h23",
            }).format(when);
        } catch {}
        return (
          <div key={j}>
            <dt>{c.name}</dt>
            <dd>
              {label ? (
                <time dateTime={when.toISOString()}>{label}</time>
              ) : (
                <span role="status">
                  {en ? "Time unavailable" : "Heure indisponible"}
                </span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
