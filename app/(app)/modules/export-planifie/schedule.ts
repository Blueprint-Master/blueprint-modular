import type { Frequence } from "./strings";

/** Local wall clock, same recurrence as bpm.scheduled_exports.next_due.
 * Walk civil dates, not multiples of 24 h. The monthly rule includes weekends.
 * At a DST gap Date uses the later time and at an overlap the first occurrence.
 */
export function nextRun(now: Date, frequency: Frequence, hour: string): Date | null {
  if (!Number.isFinite(now.getTime()) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hour)) return null;
  const [h, m] = hour.split(":").map(Number);
  for (let offset = 0; offset <= 32; offset++) {
    const next = new Date(now.getTime());
    next.setDate(now.getDate() + offset);
    next.setHours(h, m, 0, 0);
    if (next <= now || !Number.isFinite(next.getTime())) continue;
    if (frequency === "weekdays" && next.getDay() >= 1 && next.getDay() <= 5) return next;
    if (frequency === "weekly" && next.getDay() === 1) return next;
    if (frequency === "monthly" && next.getDate() === 1) return next;
  }
  return null;
}
