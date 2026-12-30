import type { AppTimer, Item, List, UsageLog } from "../data/types";
import { normalizeUrl } from "./url";

export interface Backup {
  app: "mindful";
  version: 1;
  exportedAt: string;
  lists: List[];
  items: Item[];
  appTimers: AppTimer[];
  usageLog: UsageLog[];
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const int = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0);
const intOrNull = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : null);
const COLOR = /^#[0-9a-f]{6}$/i;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Reads a backup file and returns only well-formed rows, or throws a plain-language error.
 * Links are checked again here: anything that is not http(s) is dropped, so a hand-edited file cannot add one.
 */
export function parseBackup(json: string): Backup {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error("That file is not a Mindful backup.");
  }
  if (!isObject(data) || data.app !== "mindful" || !Array.isArray(data.lists) || !Array.isArray(data.items)) {
    throw new Error("That file is not a Mindful backup.");
  }
  const lists: List[] = data.lists.filter(isObject).flatMap((l) => {
    const name = text(l.name, 60).trim();
    if (!name || typeof l.id !== "number") return [];
    return [{ id: int(l.id), name, color: COLOR.test(text(l.color, 7)) ? text(l.color, 7) : "#534AB7", isDefault: l.isDefault === true }];
  });
  if (lists.length === 0) throw new Error("That backup has no lists in it.");
  const listIds = new Set(lists.map((l) => l.id));
  const items: Item[] = data.items.filter(isObject).flatMap((i) => {
    const url = normalizeUrl(typeof i.url === "string" ? i.url : null);
    const title = text(i.title, 300).trim();
    if (!title || typeof i.id !== "number") return [];
    return [
      {
        id: int(i.id),
        title,
        url,
        note: text(i.note, 5000),
        listId: listIds.has(int(i.listId)) ? int(i.listId) : lists[0].id,
        reminderAt: intOrNull(i.reminderAt),
        done: i.done === true,
        openedCount: int(i.openedCount),
        lastOpenedAt: intOrNull(i.lastOpenedAt),
        createdAt: int(i.createdAt) || Date.now(),
      },
    ];
  });
  const appTimers: AppTimer[] = (Array.isArray(data.appTimers) ? data.appTimers : []).filter(isObject).flatMap((t) => {
    const appName = text(t.appName, 80).trim();
    if (!appName || typeof t.id !== "number") return [];
    return [{ id: int(t.id), appName, packageName: text(t.packageName, 200) || null, dailyLimitMins: Math.max(1, int(t.dailyLimitMins)), isActive: t.isActive !== false }];
  });
  const usageLog: UsageLog[] = (Array.isArray(data.usageLog) ? data.usageLog : []).filter(isObject).flatMap((u, index) => {
    const date = text(u.date, 10);
    const appName = text(u.appName, 80).trim();
    if (!DAY.test(date) || !appName) return [];
    return [{ id: index + 1, date, appName, minutesUsed: int(u.minutesUsed), overlayShown: int(u.overlayShown), itemOpened: int(u.itemOpened) }];
  });
  return { app: "mindful", version: 1, exportedAt: text(data.exportedAt, 40), lists, items, appTimers, usageLog };
}
