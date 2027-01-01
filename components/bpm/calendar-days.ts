/** ISO avec heure, ou écriture de Date.toString() et toUTCString(). */
const MACHINE_TIME = /^(\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}|(Mon|Tue|Wed|Thu|Fri|Sat|Sun),? .*\d{2}:\d{2}:\d{2})/;
const civilDate = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;

/** Une journée sans heure, par opposition à un instant. */
export function isCivilDate(value: unknown): value is string {
  return typeof value === "string" && civilDate.test(value);
}

/**
 * JavaScript lit 02/07/2026 à l'américaine (7 février) et donne une année à « Étape 12 ».
 * Sans année ou sans ordre certain, on ne devine pas.
 */
function isReadable(text: string): boolean {
  return /(^|\D)\d{4}(\D|$)/.test(text) && !/(^|\D)\d{1,2}\s*[/.-]\s*\d{1,2}\s*[/.-]\s*\d/.test(text);
}

/** Date lue dans une donnée : un instant, ou un jour sans heure. Un texte rédigé n'est ni l'un ni l'autre. */
export function isTimestamp(value: unknown): value is string {
  return typeof value === "string"
    && (civilDate.test(value) || (MACHINE_TIME.test(value) && asCalendarDate(value) !== null));
}

export function localCalendarDate(year: number, month: number, day: number): Date {
  // Unlike the multi-argument constructor, setFullYear keeps years 0–99.
  const date = new Date(0);
  date.setHours(0, 0, 0, 0);
  date.setFullYear(year, month, day);
  return date;
}

export function asCalendarDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null;
  if (typeof value === "string") {
    const parts = civilDate.exec(value);
    if (parts) {
      const [, yyyy, mm, dd] = parts;
      const year = Number(yyyy);
      const month = Number(mm) - 1;
      const day = Number(dd);
      const date = localCalendarDate(year, month, day);
      return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day
        ? date
        : null;
    }
    if (!isReadable(value)) return null;
  }
  // Existing Date objects and timestamp strings still represent instants.
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatCalendarDate(date: Date | null): string {
  if (!date) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear()).padStart(4, "0");
  return `${day}/${month}/${year}`;
}

/**
 * Texte d'un champ date. Le français garde JJ/MM/AAAA ; l'anglais nomme le mois,
 * car 02/07 s'y lit dans deux ordres.
 */
export function calendarFieldText(date: Date | null, locale: "fr" | "en"): string {
  if (locale === "fr") return formatCalendarDate(date) || "JJ/MM/AAAA";
  return date ? date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "Select a date";
}

/** Date d'une cellule. Un texte déjà rédigé reste tel que son auteur l'a écrit. */
export function calendarCellText(value: Date | string, tag: string): string {
  if (typeof value === "string" && !isTimestamp(value)) return value;
  return asCalendarDate(value)?.toLocaleDateString(tag) ?? String(value);
}

export function dayOrder(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}
