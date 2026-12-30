import { dayKey } from "../lib/dates";
import { getDb, notifyChange } from "./db";
import type { UsageLog } from "./types";

/** Opens that did not come from a tracked app's overlay (the library, a reminder) are logged under this name. */
export const MINDFUL_APP = "Mindful";

type Column = "minutesUsed" | "overlayShown" | "itemOpened";

async function add(appName: string, column: Column, amount: number, date: string) {
  const db = await getDb();
  await db.run("INSERT OR IGNORE INTO usageLog (date, appName) VALUES (?, ?)", [date, appName]);
  await db.run(`UPDATE usageLog SET ${column} = ${column} + ? WHERE date = ? AND appName = ?`, [amount, date, appName]);
  notifyChange();
}

export const addMinutes = (appName: string, minutes: number, date = dayKey()) => add(appName, "minutesUsed", minutes, date);
export const recordOverlayShown = (appName: string, date = dayKey()) => add(appName, "overlayShown", 1, date);
export const recordItemOpened = (appName: string = MINDFUL_APP, date = dayKey()) => add(appName, "itemOpened", 1, date);

export async function getMinutesUsed(appName: string, date = dayKey()): Promise<number> {
  const db = await getDb();
  const row = (await db.all<{ minutesUsed: number }>("SELECT minutesUsed FROM usageLog WHERE date = ? AND appName = ?", [date, appName]))[0];
  return row?.minutesUsed ?? 0;
}

/** Minutes used per app name on one day. */
export async function getUsageForDay(date = dayKey()): Promise<Record<string, number>> {
  const db = await getDb();
  const rows = await db.all<UsageLog>("SELECT * FROM usageLog WHERE date = ?", [date]);
  return Object.fromEntries(rows.map((r) => [r.appName, r.minutesUsed]));
}

export async function getUsageLog(): Promise<UsageLog[]> {
  const db = await getDb();
  return db.all<UsageLog>("SELECT * FROM usageLog ORDER BY date ASC, id ASC");
}
