import AsyncStorage from "@react-native-async-storage/async-storage";
// The pure-JavaScript SQLite build: the browser preview cannot run expo-sqlite's web worker.
import initSqlJs from "sql.js/dist/sql-asm.js";

import type { Driver, SqlValue } from "./types";

export class StorageUnavailableError extends Error {}

const KEY = "mindful.db.v1";

function toBase64(bytes: Uint8Array): string {
  let text = "";
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}

function fromBase64(text: string): Uint8Array {
  const raw = atob(text);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** Browser preview storage: the same SQL on sql.js, saved to the browser between visits. */
export async function openDriver(): Promise<Driver> {
  const SQL = await initSqlJs();
  const saved = await AsyncStorage.getItem(KEY);
  const db = saved ? new SQL.Database(fromBase64(saved)) : new SQL.Database();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const save = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, 150);
  };
  const flush = () => {
    if (!timer) return;
    clearTimeout(timer);
    timer = undefined;
    void AsyncStorage.setItem(KEY, toBase64(db.export()));
  };
  // A reload right after a change would otherwise lose it.
  window.addEventListener("pagehide", flush);
  return {
    async exec(sql) {
      db.exec(sql);
      save();
    },
    async run(sql, params: SqlValue[] = []) {
      db.run(sql, params);
      const id = db.exec("SELECT last_insert_rowid()")[0]?.values[0]?.[0];
      save();
      return typeof id === "number" ? id : 0;
    },
    async all<T>(sql: string, params: SqlValue[] = []) {
      const stmt = db.prepare(sql);
      const rows: T[] = [];
      try {
        stmt.bind(params);
        while (stmt.step()) rows.push(stmt.getAsObject() as T);
      } finally {
        stmt.free();
      }
      return rows;
    },
  };
}
