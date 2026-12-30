import type { Item } from "../data/types";

export const OVERLAY_MIN_ITEMS = 3;
export const OVERLAY_MAX_ITEMS = 5;

/**
 * Picks what the overlay offers when a daily limit is reached: up to five items that are not done.
 * Due reminders come first (the longest overdue leading), then the least recently opened, with items that were
 * never opened ahead of the rest and the oldest saved first among those.
 */
export function pickOverlayItems(items: readonly Item[], now: number = Date.now(), max: number = OVERLAY_MAX_ITEMS): Item[] {
  const open = items.filter((i) => !i.done);
  const due = open
    .filter((i) => i.reminderAt !== null && i.reminderAt <= now)
    .sort((a, b) => (a.reminderAt as number) - (b.reminderAt as number));
  const dueIds = new Set(due.map((i) => i.id));
  const rest = open
    .filter((i) => !dueIds.has(i.id))
    .sort((a, b) => {
      if (a.lastOpenedAt === null && b.lastOpenedAt === null) return a.createdAt - b.createdAt;
      if (a.lastOpenedAt === null) return -1;
      if (b.lastOpenedAt === null) return 1;
      return a.lastOpenedAt - b.lastOpenedAt;
    });
  return [...due, ...rest].slice(0, Math.max(0, max));
}
