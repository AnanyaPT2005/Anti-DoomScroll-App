const two = (n: number) => String(n).padStart(2, "0");

/** Local calendar day as YYYY-MM-DD. */
export function dayKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** The day `days` before (negative) or after `date`, as a day key. */
export function shiftDay(date: Date, days: number): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  return dayKey(d);
}

/** The last `count` day keys ending today, oldest first. */
export function lastDays(count: number, today: Date = new Date()): string[] {
  return Array.from({ length: count }, (_, i) => shiftDay(today, i - (count - 1)));
}

export function formatReminder(at: number, now: Date = new Date()): string {
  const d = new Date(at);
  const time = d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const key = dayKey(d);
  if (key === dayKey(now)) return `Today, ${time}`;
  if (key === shiftDay(now, 1)) return `Tomorrow, ${time}`;
  if (key === shiftDay(now, -1)) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}, ${time}`;
}
