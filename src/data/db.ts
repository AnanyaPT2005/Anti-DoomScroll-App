import { openDriver } from "./driver";
import { seedDefaultLists, seedExamples } from "./seed";
import type { Driver } from "./types";

const SCHEMA_VERSION = 1;

const MIGRATIONS: Record<number, string> = {
  1: `
    CREATE TABLE IF NOT EXISTS lists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      isDefault INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      url TEXT,
      note TEXT NOT NULL DEFAULT '',
      listId INTEGER NOT NULL,
      reminderAt INTEGER,
      done INTEGER NOT NULL DEFAULT 0,
      openedCount INTEGER NOT NULL DEFAULT 0,
      lastOpenedAt INTEGER,
      createdAt INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS appTimers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      appName TEXT NOT NULL,
      packageName TEXT,
      dailyLimitMins INTEGER NOT NULL,
      isActive INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS usageLog (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      appName TEXT NOT NULL,
      minutesUsed INTEGER NOT NULL DEFAULT 0,
      overlayShown INTEGER NOT NULL DEFAULT 0,
      itemOpened INTEGER NOT NULL DEFAULT 0,
      UNIQUE (date, appName)
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS items_list ON items (listId);
  `,
};

async function migrate(db: Driver) {
  const row = (await db.all<{ user_version: number }>("PRAGMA user_version"))[0];
  const current = row?.user_version ?? 0;
  for (let v = current + 1; v <= SCHEMA_VERSION; v++) {
    await db.exec(MIGRATIONS[v]);
    await db.exec(`PRAGMA user_version = ${v}`);
  }
  if (current === 0) {
    await seedDefaultLists(db);
    await seedExamples(db);
  }
}

let opening: Promise<Driver> | undefined;

/** The one open database, created and migrated on first use. */
export function getDb(): Promise<Driver> {
  opening ??= openDriver().then(async (db) => {
    await migrate(db);
    return db;
  });
  return opening;
}

const listeners = new Set<() => void>();
let version = 0;

/** Call after every write so screens reading through `useLive` load again. */
export function notifyChange() {
  version++;
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getVersion() {
  return version;
}
