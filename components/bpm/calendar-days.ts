/**
 * Écritures de machine : ISO avec heure, puis celles de JavaScript, de Java, de
 * ctime et des courriels. Aucun commentaire ne suit l'heure, et « 2026-07-02 09:00-12:00 » est une plage, pas un fuseau.
 */
const MACHINE_TIME = [
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}([.,]\d+)?)?(Z|[+-]\d{2}(:?\d{2})?)?$/,
  /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2}([.,]\d+)?( ?[+-]\d{2}(:?\d{2})?)?)?( ?(Z|UTC))?$/,
  /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun),? [\w ]+ \d{2}:\d{2}:\d{2}( (GMT|UTC)?([+-]\d{4})?)?( \d{4})?( \(.*\))?$/,
];
const civilDate = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;

/** Une journée sans heure, par opposition à un instant. */
export function isCivilDate(value: unknown): value is string {
  return typeof value === "string" && civilDate.test(value);
}

/** Mots que JavaScript comprend. Il ignore les autres : « avril 2026 » devient le 1er janvier. */
const DATE_WORDS = /^(jan(uary)?|feb(ruary)?|mar(ch)?|apr(il)?|may|june?|july?|aug(ust)?|sept?(ember)?|oct(ober)?|nov(ember)?|dec(ember)?|mon(day)?|tue(s(day)?)?|wed(nesday)?|thu(rs(day)?)?|fri(day)?|sat(urday)?|sun(day)?|am|pm|gmt|utc|t|z)$/i;

/**
 * JavaScript lit 02/07/2026 à l'américaine (7 février) et donne une année à « Étape 12 ».
 * Sans année, sans ordre certain ou avec un mot inconnu, on ne devine pas.
 */
function isReadable(text: string): boolean {
  if (MACHINE_TIME.some(shape => shape.test(text))) return true;
  if (/^\d{4}-\d{2}-\d{2}[T ]/.test(text)) return false;
  const plain = text.replace(/\([^)]*\)/g, "");
  return /(^|\D)\d{4}(\D|$)/.test(plain)
    && !/(^|\D)\d{1,2}\s*[/.-]\s*\d{1,2}\s*[/.-]\s*\d/.test(plain)
    && (plain.match(/\p{L}+/gu) ?? []).every(word => DATE_WORDS.test(word));
}

/**
 * Texte d'une date reçue d'une API ou d'un code non typé. Un objet Date ou un
 * horodatage en millisecondes devient un instant ISO ; une valeur absente, un texte vide.
 */
export function dateText(value: unknown): string {
  if (value == null) return "";
  const time = value instanceof Date ? value.getTime()
    : typeof value === "number" && Math.abs(value) >= 1e11 ? value : NaN;
  return Math.abs(time) <= 8.64e15 ? new Date(time).toISOString()
    : value instanceof Date || Number.isNaN(value) ? "" : String(value);
}

/** Date lue dans une donnée : un instant, ou un jour sans heure. Un texte rédigé n'est ni l'un ni l'autre. */
export function isTimestamp(value: unknown): boolean {
  const text = dateText(value);
  return civilDate.test(text) || (MACHINE_TIME.some(shape => shape.test(text)) && asCalendarDate(text) !== null);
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
  return asCalendarDate(value)?.toLocaleDateString(tag) ?? dateText(value);
}

export function dayOrder(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}
