import { asCalendarDate, dateText, isCivilDate, isTimestamp, localCalendarDate } from "./calendar-days";
import type { BpmLocale } from "./i18n";

const TEXTS = {
  fr: {
    tag: "fr-FR",
    now: "à l'instant",
    today: "aujourd'hui",
    yesterday: "hier",
    minutes: (n: number) => `il y a ${n} min`,
    hours: (n: number) => `il y a ${n} h`,
    days: (n: number) => `il y a ${n} j`,
  },
  en: {
    tag: "en-US",
    now: "just now",
    today: "today",
    yesterday: "yesterday",
    minutes: (n: number) => `${n} min ago`,
    hours: (n: number) => `${n} h ago`,
    days: (n: number) => `${n} d ago`,
  },
} as const;

const DAY = 24 * 60 * 60 * 1000;

/** Jours de calendrier écoulés : un changement d'heure ne décale pas le compte. */
function daysSince(date: Date, now: Date): number {
  const start = (d: Date) => localCalendarDate(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((start(now) - start(date)) / DAY);
}

/** Instant de tri, ou null ; une date seule vaut le début de sa journée locale. */
export function eventTime(value: string): number | null {
  return asCalendarDate(dateText(value))?.getTime() ?? null;
}

/**
 * Date d'un événement. Une date seule (AAAA-MM-JJ) s'écrit sans heure : lui en
 * donner une montrerait une information que personne n'a saisie. Un texte déjà
 * rédigé (« 12 jan. 2026 », 02/07/2026) s'affiche tel quel, jamais réinterprété.
 */
export function formatEventDate(value: string, locale: BpmLocale, now = new Date()): string {
  const text = dateText(value);
  const date = isTimestamp(text) ? asCalendarDate(text) : null;
  if (!date) return text;
  const t = TEXTS[locale];
  const days = daysSince(date, now);
  if (isCivilDate(value)) {
    if (days === 0) return t.today;
    if (days === 1) return t.yesterday;
    if (days > 1 && days < 7) return t.days(days);
    return date.toLocaleDateString(t.tag, { day: "numeric", month: "short", year: "numeric" });
  }
  const elapsed = now.getTime() - date.getTime();
  if (elapsed >= 0 && elapsed < 7 * DAY) {
    const minutes = Math.floor(elapsed / 60000);
    if (minutes < 1) return t.now;
    if (minutes < 60) return t.minutes(minutes);
    if (elapsed < DAY) return t.hours(Math.floor(minutes / 60));
    return days === 1 ? t.yesterday : t.days(days);
  }
  return date.toLocaleDateString(t.tag, {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

/** Titre d'un groupe d'événements du même jour. Un texte déjà rédigé est son propre titre. */
export function dayHeading(value: string, locale: BpmLocale, now = new Date()): string {
  const text = dateText(value);
  const date = isTimestamp(text) ? asCalendarDate(text) : null;
  if (!date) return text.trim();
  const t = TEXTS[locale];
  const days = daysSince(date, now);
  const word = days === 0 ? t.today : days === 1 ? t.yesterday : null;
  return word
    ? word[0]!.toUpperCase() + word.slice(1)
    : date.toLocaleDateString(t.tag, { day: "numeric", month: "long", year: "numeric" });
}
