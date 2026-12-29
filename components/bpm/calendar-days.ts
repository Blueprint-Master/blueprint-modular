const civilDate = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;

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

export function dayOrder(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}
