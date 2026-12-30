import { type Backup, parseBackup } from "../lib/backup";
import { getTimers } from "./appTimers";
import { getDb, notifyChange } from "./db";
import { getItems } from "./items";
import { getLists } from "./lists";
import { seedDefaultLists } from "./seed";
import { getUsageLog } from "./usageLog";

export async function exportData(): Promise<string> {
  const backup: Backup = {
    app: "mindful",
    version: 1,
    exportedAt: new Date().toISOString(),
    lists: await getLists(),
    items: await getItems(),
    appTimers: await getTimers(),
    usageLog: await getUsageLog(),
  };
  return JSON.stringify(backup, null, 2);
}

async function clearTables() {
  const db = await getDb();
  await db.exec("DELETE FROM items; DELETE FROM lists; DELETE FROM appTimers; DELETE FROM usageLog; DELETE FROM settings WHERE key <> 'theme';");
}

/** Replaces everything on this phone with the backup. Throws a plain-language error when the file is not one. */
export async function importData(json: string): Promise<{ items: number; lists: number }> {
  const backup = parseBackup(json);
  const db = await getDb();
  await clearTables();
  for (const l of backup.lists) {
    await db.run("INSERT OR REPLACE INTO lists (id, name, color, isDefault) VALUES (?, ?, ?, ?)", [l.id, l.name, l.color, l.isDefault ? 1 : 0]);
  }
  for (const i of backup.items) {
    await db.run(
      "INSERT OR REPLACE INTO items (id, title, url, note, listId, reminderAt, done, openedCount, lastOpenedAt, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [i.id, i.title, i.url, i.note, i.listId, i.reminderAt, i.done ? 1 : 0, i.openedCount, i.lastOpenedAt, i.createdAt],
    );
  }
  for (const t of backup.appTimers) {
    await db.run("INSERT OR REPLACE INTO appTimers (id, appName, packageName, dailyLimitMins, isActive) VALUES (?, ?, ?, ?, ?)", [
      t.id,
      t.appName,
      t.packageName,
      t.dailyLimitMins,
      t.isActive ? 1 : 0,
    ]);
  }
  for (const u of backup.usageLog) {
    await db.run("INSERT OR REPLACE INTO usageLog (date, appName, minutesUsed, overlayShown, itemOpened) VALUES (?, ?, ?, ?, ?)", [
      u.date,
      u.appName,
      u.minutesUsed,
      u.overlayShown,
      u.itemOpened,
    ]);
  }
  // A backup without a default list still needs somewhere for a deleted list's items to go.
  if (!backup.lists.some((l) => l.isDefault)) await db.run("UPDATE lists SET isDefault = 1 WHERE id = ?", [backup.lists[0].id]);
  notifyChange();
  return { items: backup.items.length, lists: backup.lists.length };
}

/** Removes every item, tracked app and statistic, and leaves the four default lists. The theme choice stays. */
export async function deleteAllData() {
  const db = await getDb();
  await clearTables();
  await seedDefaultLists(db);
  notifyChange();
}
