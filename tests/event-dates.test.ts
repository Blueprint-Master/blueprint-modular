import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { ActivityFeed } from "@/components/bpm/ActivityFeed";
import { Changelog } from "@/components/bpm/Changelog";
import { asCalendarDate, calendarCellText } from "@/components/bpm/calendar-days";
import { DateInput } from "@/components/bpm/DateInput";
import { DateRangePicker } from "@/components/bpm/DateRangePicker";
import { dayHeading, formatEventDate } from "@/components/bpm/event-date";
import { BpmI18nProvider } from "@/components/bpm/i18n";
import { NotificationCenter } from "@/components/bpm/NotificationCenter";
import { StatusTracker } from "@/components/bpm/StatusTracker";
import { Timeline } from "@/components/bpm/Timeline";

const now = new Date(2026, 6, 10, 10, 0);
const local = (day: number, hour: number) => new Date(2026, 6, day, hour).toISOString();
const clock = /\d{1,2}:\d{2}|il y a \d+ (min|h)|\d+ (min|h) ago/;
const html = (locale: "fr" | "en", node: ReactNode) =>
  renderToStaticMarkup(createElement(BpmI18nProvider, { locale, children: node }));

const titles = (dates: string[], sortOrder?: "asc" | "desc") =>
  [...html("fr", createElement(Timeline, { sortOrder, events: dates.map((date, i) => ({ date, title: `#${i}#` })) })).matchAll(/#(\d)#/g)].map(m => Number(m[1]));

beforeAll(() => { vi.useFakeTimers(); vi.setSystemTime(now); });
afterAll(() => { vi.useRealTimers(); });

describe("dates d'événement", () => {
  it("une date seule ne reçoit jamais d'heure, et garde son jour", () => {
    for (const day of ["2026-01-02", "2026-07-04", "2026-07-09", "2026-07-10", "2027-03-01"]) {
      for (const locale of ["fr", "en"] as const) expect(formatEventDate(day, locale, now), day).not.toMatch(clock);
    }
    expect(formatEventDate("2026-01-02", "fr", now)).toBe("2 janv. 2026");
    expect(formatEventDate("2026-01-02", "en", now)).toBe("Jan 2, 2026");
    expect(formatEventDate("2026-07-10", "fr", now)).toBe("aujourd'hui");
    expect(formatEventDate("2026-07-09", "en", now)).toBe("yesterday");
    expect(formatEventDate("2026-07-04", "en", now)).toBe("6 d ago");
    expect(formatEventDate("2026-07-03", "en", now)).toBe("Jul 3, 2026");
  });

  it("un instant garde son heure, et « hier » veut dire la veille", () => {
    expect(formatEventDate(local(10, 8), "fr", now)).toBe("il y a 2 h");
    expect(formatEventDate(local(9, 9), "fr", now)).toBe("hier");
    expect(formatEventDate(local(8, 11), "fr", now)).toBe("il y a 2 j");
    expect(formatEventDate(local(1, 14), "en", now)).toMatch(/Jul 1, 2026.*2:00/);
  });

  it("rend telle quelle une date illisible", () => {
    expect(formatEventDate("bientôt", "fr", now)).toBe("bientôt");
    expect(dayHeading("bientôt", "fr", now)).toBe("bientôt");
    expect(dayHeading("", "fr", now)).toBe("");
    expect(formatEventDate("2026-02-31", "fr", now)).toBe("2026-02-31");
  });

  it("aucun composant n'invente d'heure, dans aucune langue", () => {
    const date = "2026-07-10";
    const nodes = {
      tracker: createElement(StatusTracker, { stages: [{ label: "A", status: "completed", date }] }),
      trackerVertical: createElement(StatusTracker, { direction: "vertical", stages: [{ label: "A", status: "current", date }] }),
      timeline: createElement(Timeline, { groupByDate: true, maxItems: 1, events: [{ title: "A", date }, { title: "B", date }] }),
      changelog: createElement(Changelog, { groupByDate: true, maxItems: 1, changes: [1, 2].map(after => ({ field: "f", before: 0, after, actor: "M", date })) }),
      feed: createElement(ActivityFeed, { activities: [{ id: "1", actor: "M", action: "a", timestamp: date }] } as never),
      notifications: createElement(NotificationCenter, { onMarkRead() {}, notifications: [{ id: "1", title: "T", message: "m", type: "info", timestamp: date, read: false }] } as never),
    };
    for (const [name, node] of Object.entries(nodes)) {
      const text = (locale: "fr" | "en") => html(locale, node).replace(/<[^>]*>/g, " ");
      expect(text("fr"), name).not.toMatch(clock);
      expect(text("en"), name).not.toMatch(clock);
      expect(html("en", node), name).not.toMatch(/aujourd|Hier|Voir|En cours|Suivi|Journal/i);
    }
  });

  it("une date déjà rédigée s'affiche telle quelle, dans chaque composant", () => {
    const written = ["12 jan. 2026", "Jan 12, 2026", "02/07/2026", "02/07/2026 14:30", "Le 02.07.2026", "Jan 2025", "2026", "2026-07", "Étape 12", "26 jan. – 13 mars 2026", "mardi 3 mars 2026 à 14:30", "avril 2026", "2026-07-02 09:00-12:00", "2026-07-02 14:30 (reporté)"];
    for (const date of written) for (const locale of ["fr", "en"] as const) {
      const nodes = [
        createElement(StatusTracker, { stages: [{ label: "A", status: "completed", date }] }),
        createElement(Timeline, { groupByDate: true, events: [{ title: "A", date }] }),
        createElement(Timeline, { items: [{ title: "A", date }] }),
        createElement(Changelog, { groupByDate: true, changes: [{ field: "f", before: 0, after: 1, actor: "M", date }] }),
        createElement(ActivityFeed, { activities: [{ id: "1", actor: "M", action: "a", timestamp: date }] } as never),
        createElement(NotificationCenter, { onMarkRead() {}, notifications: [{ id: "1", title: "T", message: "m", type: "info", timestamp: date, read: false }] } as never),
      ];
      for (const node of nodes) {
        const text = html(locale, node);
        expect(text, date).toContain(date);
        expect(text, date).not.toMatch(/00:00|févr|Feb|il y a|ago|instant|just now|inconnue|Unknown/);
      }
      expect(calendarCellText(date, "fr-FR")).toBe(date);
    }
  });

  it("accepte ce qu'une API ou un code non typé envoie : Date, millisecondes, absence", () => {
    const moment = new Date(2026, 0, 5, 14, 30);
    const shown = (date: unknown, locale: "fr" | "en" = "fr") => [
      createElement(StatusTracker, { stages: [{ label: "A", status: "completed", date }, { label: "B", status: "pending" }] } as never),
      createElement(Timeline, { groupByDate: true, events: [{ title: "A", date }, { title: "B", date: "2026-07-02" }] } as never),
      createElement(Changelog, { groupByDate: true, changes: [{ field: "f", before: 0, after: 1, actor: "M", date }] } as never),
      createElement(ActivityFeed, { activities: [{ id: "1", actor: "M", action: "a", timestamp: date }] } as never),
      createElement(NotificationCenter, { onMarkRead() {}, notifications: [{ id: "1", title: "T", message: "m", type: "info", timestamp: date, read: false }] } as never),
    ].map(node => html(locale, node));
    for (const date of [moment, moment.getTime()]) for (const text of shown(date)) expect(text).toMatch(/5 janv|05\/01\/2026/);
    for (const date of [null, undefined, "", NaN, new Date(NaN)]) for (const text of shown(date)) expect(text).not.toMatch(/Invalid|NaN|null|undefined|1970/);
    expect(shown(null)[1]).toContain("Date inconnue");
    expect(titles(["2026-07-02 14:30:00.5-07", "2026-01-02 14:30:00.12-07"], "asc")).toEqual([1, 0]);
    expect(calendarCellText(new Date(NaN), "fr-FR")).toBe("");
    for (const text of shown(2026)) expect(text).toContain("2026");
  });

  it("lit encore les dates écrites par une machine", () => {
    const moment = new Date(2026, 0, 5, 14, 30);
    const minutes = -moment.getTimezoneOffset();
    const offset = `${minutes < 0 ? "-" : "+"}${String(Math.abs(minutes) / 60).padStart(2, "0")}:00`;
    for (const text of [moment.toISOString(), moment.toString(), moment.toUTCString(), "2026-01-05 14:30:00", "2026-01-05T14:30",
      "Mon Jan  5 14:30:00 2026", "Mon, 05 Jan 2026 14:30:00 " + offset.replace(":", ""), `2026-01-05 14:30:00.5${offset}`, `2026-01-05T14:30:00.12${offset}`, `2026-01-05 14:30:00.123456${offset.slice(0, 3)}`]) {
      expect(formatEventDate(text, "fr", now), text).toMatch(/^5 janv\. 2026.*\d{2}:30$/);
    }
    expect(calendarCellText("2026-07-02", "fr-FR")).toBe("02/07/2026");
  });

  it("ne devine jamais l'ordre jour-mois dans un champ", () => {
    for (const text of ["02/07/2026", "Le 02/07/2026", "02.07.2026", "2-7-2026", "02/07", "avril 2026", "Livraison 2026", "2026-07-02 14:30-16:00"]) expect(asCalendarDate(text), text).toBeNull();
    expect(asCalendarDate("2026/07/02")?.getMonth()).toBe(6);
    expect(asCalendarDate("Jul 2, 2026")?.getMonth()).toBe(6);
  });

  it("la frise garde l'ordre de l'auteur quand ses jalons ne se trient pas", () => {
    expect(titles(["12 jan. 2026", "26 jan. – 13 mars 2026", "15 avr. 2026"], "asc")).toEqual([0, 1, 2]);
    expect(titles(["03/02/2026", "01/03/2026"])).toEqual([0, 1]);
    const months = ["janvier 2026", "février 2026", "mars 2026", "avril 2026", "mai 2026"];
    expect(titles(months, "asc")).toEqual([0, 1, 2, 3, 4]);
    expect(titles(months)).toEqual([0, 1, 2, 3, 4]);
    expect(titles(["Jan 12, 2026", "Apr 15, 2026"])).toEqual([1, 0]);
    expect(titles(["2026-01-12", "2026-04-15", ""])).toEqual([1, 0, 2]);
  });

  it("le champ date nomme le mois en anglais et garde JJ/MM/AAAA en français", () => {
    const value = "2026-07-02";
    expect(html("fr", createElement(DateInput, { value }))).toContain("02/07/2026");
    expect(html("fr", createElement(DateInput, {}))).toContain("JJ/MM/AAAA");
    expect(html("en", createElement(DateInput, { value }))).toContain("Jul 2, 2026");
    const range = html("en", createElement(DateRangePicker, { start: value }));
    expect(range).toContain("Jul 2, 2026");
    expect(range).toContain("Select a date");
    expect(range).not.toContain("JJ/MM");
  });
});
