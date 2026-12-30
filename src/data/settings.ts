import { dayKey } from "../lib/dates";
import { getDb, notifyChange } from "./db";

export type ThemeChoice = "system" | "light" | "dark";

export async function getSetting(key: string): Promise<string | null> {
  const db = await getDb();
  return (await db.all<{ value: string }>("SELECT value FROM settings WHERE key = ?", [key]))[0]?.value ?? null;
}

export async function setSetting(key: string, value: string) {
  const db = await getDb();
  await db.run("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", [key, value]);
  notifyChange();
}

export async function getTheme(): Promise<ThemeChoice> {
  const value = await getSetting("theme");
  return value === "light" || value === "dark" ? value : "system";
}

export const setTheme = (theme: ThemeChoice) => setSetting("theme", theme);

const snoozeKey = (timerId: number, date: string) => `snooze:${date}:${timerId}`;

/** Extra minutes taken today with "5 more minutes" for one tracked app. */
export async function getSnoozedMins(timerId: number, date = dayKey()): Promise<number> {
  return Number(await getSetting(snoozeKey(timerId, date))) || 0;
}

/** Sets today's allowance so the overlay returns `minutes` after the current use. */
export async function setSnoozedMins(timerId: number, minutes: number, date = dayKey()) {
  await setSetting(snoozeKey(timerId, date), String(Math.max(0, minutes)));
}

export async function hasExamples(): Promise<boolean> {
  return (await getSetting("examples")) === "1";
}
