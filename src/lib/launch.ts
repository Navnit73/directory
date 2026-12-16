// Pure launch-date rules. No imports, so `node --test` can load it directly.
// All launch days are UTC calendar days stored as midnight UTC.

export const DAY_MS = 86_400_000;
export const FREE_WAIT_DAYS = 30;
export const BOOKING_WINDOW_DAYS = 90; // how far past the earliest free day a maker may book

export function utcDay(d: Date = new Date()): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function addDays(d: Date, n: number): Date {
  return new Date(utcDay(d).getTime() + n * DAY_MS);
}

export function toDateKey(d: Date): string {
  return utcDay(d).toISOString().slice(0, 10);
}

/** Parses a strict YYYY-MM-DD key; rejects impossible dates like 2026-02-31. */
export function parseDateKey(key: unknown): Date | null {
  if (typeof key !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const d = new Date(`${key}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime()) && toDateKey(d) === key ? d : null;
}

export function earliestFreeDay(now: Date = new Date()): Date {
  return addDays(now, FREE_WAIT_DAYS);
}

/** Every bookable free day, earliest first. */
export function freeDayRange(now: Date = new Date()): Date[] {
  const start = earliestFreeDay(now);
  return Array.from({ length: BOOKING_WINDOW_DAYS + 1 }, (_, i) => addDays(start, i));
}

export function isBookableFreeDay(day: Date, now: Date = new Date()): boolean {
  const t = utcDay(day).getTime();
  return (
    t === day.getTime() &&
    t >= earliestFreeDay(now).getTime() &&
    t <= addDays(earliestFreeDay(now), BOOKING_WINDOW_DAYS).getTime()
  );
}

/** Launch day an approval assigns: paid launches go out today; free ones keep their booked day unless it already passed. */
export function launchDayOnApproval(
  launchType: "FREE" | "PAID",
  booked: Date | null,
  now: Date = new Date()
): Date {
  const today = utcDay(now);
  if (launchType === "PAID" || !booked) return today;
  return booked.getTime() < today.getTime() ? today : booked;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function hoursUntilNextDay(now: Date = new Date()): number {
  return Math.ceil((addDays(now, 1).getTime() - now.getTime()) / 3_600_000);
}
