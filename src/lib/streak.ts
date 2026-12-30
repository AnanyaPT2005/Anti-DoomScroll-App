import { shiftDay } from "./dates";

/**
 * Days in a row, ending today, with at least one saved item opened. A day that is not over yet does not break the
 * run: when today has nothing, the count ends yesterday.
 */
export function currentStreak(activeDays: ReadonlySet<string>, today: Date = new Date()): number {
  let offset = activeDays.has(shiftDay(today, 0)) ? 0 : -1;
  let count = 0;
  while (activeDays.has(shiftDay(today, offset))) {
    count++;
    offset--;
  }
  return count;
}
