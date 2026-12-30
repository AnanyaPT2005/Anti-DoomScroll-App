import { getDb, notifyChange } from "./db";
import type { AppTimer } from "./types";

type Row = Omit<AppTimer, "isActive"> & { isActive: number };
const toTimer = (r: Row): AppTimer => ({ ...r, isActive: r.isActive === 1 });

export interface TimerInput {
  appName: string;
  packageName: string | null;
  dailyLimitMins: number;
}

export async function getTimers(): Promise<AppTimer[]> {
  const db = await getDb();
  return (await db.all<Row>("SELECT * FROM appTimers ORDER BY id ASC")).map(toTimer);
}

export async function getTimer(id: number): Promise<AppTimer | null> {
  const db = await getDb();
  const row = (await db.all<Row>("SELECT * FROM appTimers WHERE id = ?", [id]))[0];
  return row ? toTimer(row) : null;
}

export async function createTimer(input: TimerInput): Promise<number> {
  const db = await getDb();
  const id = await db.run("INSERT INTO appTimers (appName, packageName, dailyLimitMins, isActive) VALUES (?, ?, ?, 1)", [
    input.appName.trim(),
    input.packageName?.trim() || null,
    Math.max(1, Math.round(input.dailyLimitMins)),
  ]);
  notifyChange();
  return id;
}

export async function updateTimer(id: number, input: TimerInput) {
  const db = await getDb();
  await db.run("UPDATE appTimers SET appName = ?, packageName = ?, dailyLimitMins = ? WHERE id = ?", [
    input.appName.trim(),
    input.packageName?.trim() || null,
    Math.max(1, Math.round(input.dailyLimitMins)),
    id,
  ]);
  notifyChange();
}

export async function setTimerActive(id: number, isActive: boolean) {
  const db = await getDb();
  await db.run("UPDATE appTimers SET isActive = ? WHERE id = ?", [isActive ? 1 : 0, id]);
  notifyChange();
}

export async function deleteTimer(id: number) {
  const db = await getDb();
  await db.run("DELETE FROM appTimers WHERE id = ?", [id]);
  notifyChange();
}

export async function restoreTimer(timer: AppTimer) {
  const db = await getDb();
  await db.run("INSERT OR REPLACE INTO appTimers (id, appName, packageName, dailyLimitMins, isActive) VALUES (?, ?, ?, ?, ?)", [
    timer.id,
    timer.appName,
    timer.packageName,
    timer.dailyLimitMins,
    timer.isActive ? 1 : 0,
  ]);
  notifyChange();
}
