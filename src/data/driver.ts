import { requireOptionalNativeModule } from "expo";

import type { Driver, SqlValue } from "./types";

/** Thrown when the installed app was built before expo-sqlite was added and needs a fresh build. */
export class StorageUnavailableError extends Error {
  constructor() {
    super("On-device storage is not part of this build yet.");
    this.name = "StorageUnavailableError";
  }
}

/** Phone storage: expo-sqlite. */
export async function openDriver(): Promise<Driver> {
  // expo-sqlite throws at import time when its native half is missing, so it is loaded only after this check.
  if (!requireOptionalNativeModule("ExpoSQLite")) throw new StorageUnavailableError();
  const SQLite = require("expo-sqlite") as typeof import("expo-sqlite");
  const db = await SQLite.openDatabaseAsync("mindful.db");
  return {
    exec: (sql) => db.execAsync(sql),
    run: async (sql, params: SqlValue[] = []) => (await db.runAsync(sql, params)).lastInsertRowId,
    all: <T,>(sql: string, params: SqlValue[] = []) => db.getAllAsync<T>(sql, params),
  };
}
