import { toDateKey } from "@/lib/launch";

/** The board's signature: every launch day is headed by a mono date stamp. */
export function DateStamp({ day, className = "" }: { day: Date; className?: string }) {
  const label = day.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
  return (
    <time dateTime={toDateKey(day)} className={`stamp uppercase ${className}`}>
      {label}
    </time>
  );
}
