import { normalizeUrl, resolveTitle } from "../lib/url";
import { getDb, notifyChange } from "./db";
import type { Item } from "./types";

type Row = Omit<Item, "done"> & { done: number };
const toItem = (r: Row): Item => ({ ...r, done: r.done === 1 });

export interface ItemInput {
  title: string;
  url: string | null;
  note: string;
  listId: number;
  reminderAt: number | null;
}

/** Cleans what was typed: the link is kept only when it is http(s), and an empty title takes the link's domain. */
export function cleanItemInput(input: ItemInput): ItemInput {
  const url = normalizeUrl(input.url);
  return { ...input, url, title: resolveTitle(input.title, url), note: input.note.trim() };
}

export async function getItems(): Promise<Item[]> {
  const db = await getDb();
  return (await db.all<Row>("SELECT * FROM items ORDER BY done ASC, createdAt DESC")).map(toItem);
}

export async function getItem(id: number): Promise<Item | null> {
  const db = await getDb();
  const row = (await db.all<Row>("SELECT * FROM items WHERE id = ?", [id]))[0];
  return row ? toItem(row) : null;
}

export async function createItem(input: ItemInput): Promise<number> {
  const db = await getDb();
  const clean = cleanItemInput(input);
  const id = await db.run(
    "INSERT INTO items (title, url, note, listId, reminderAt, done, openedCount, lastOpenedAt, createdAt) VALUES (?, ?, ?, ?, ?, 0, 0, NULL, ?)",
    [clean.title, clean.url, clean.note, clean.listId, clean.reminderAt, Date.now()],
  );
  notifyChange();
  return id;
}

export async function updateItem(id: number, input: ItemInput) {
  const db = await getDb();
  const clean = cleanItemInput(input);
  await db.run("UPDATE items SET title = ?, url = ?, note = ?, listId = ?, reminderAt = ? WHERE id = ?", [
    clean.title,
    clean.url,
    clean.note,
    clean.listId,
    clean.reminderAt,
    id,
  ]);
  notifyChange();
}

export async function deleteItem(id: number) {
  const db = await getDb();
  await db.run("DELETE FROM items WHERE id = ?", [id]);
  notifyChange();
}

/** Puts a deleted item back exactly as it was, for Undo. */
export async function restoreItem(item: Item) {
  const db = await getDb();
  await db.run(
    "INSERT OR REPLACE INTO items (id, title, url, note, listId, reminderAt, done, openedCount, lastOpenedAt, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    [item.id, item.title, item.url, item.note, item.listId, item.reminderAt, item.done ? 1 : 0, item.openedCount, item.lastOpenedAt, item.createdAt],
  );
  notifyChange();
}

export async function setItemDone(id: number, done: boolean) {
  const db = await getDb();
  await db.run("UPDATE items SET done = ? WHERE id = ?", [done ? 1 : 0, id]);
  notifyChange();
}

export async function markItemOpened(id: number) {
  const db = await getDb();
  await db.run("UPDATE items SET openedCount = openedCount + 1, lastOpenedAt = ? WHERE id = ?", [Date.now(), id]);
  notifyChange();
}
