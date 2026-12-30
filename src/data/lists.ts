import { getDb, notifyChange } from "./db";
import type { List } from "./types";

type Row = { id: number; name: string; color: string; isDefault: number };
const toList = (r: Row): List => ({ id: r.id, name: r.name, color: r.color, isDefault: r.isDefault === 1 });

export async function getLists(): Promise<List[]> {
  const db = await getDb();
  return (await db.all<Row>("SELECT * FROM lists ORDER BY isDefault DESC, id ASC")).map(toList);
}

export async function createList(name: string, color: string): Promise<number> {
  const db = await getDb();
  const id = await db.run("INSERT INTO lists (name, color, isDefault) VALUES (?, ?, 0)", [name.trim(), color]);
  notifyChange();
  return id;
}

export async function updateList(id: number, patch: { name: string; color: string }) {
  const db = await getDb();
  await db.run("UPDATE lists SET name = ?, color = ? WHERE id = ?", [patch.name.trim(), patch.color, id]);
  notifyChange();
}

/** Default lists stay. Items of a deleted list move to the first default list, so nothing saved is lost. */
export async function deleteList(id: number): Promise<boolean> {
  const db = await getDb();
  const lists = await getLists();
  const target = lists.find((l) => l.id === id);
  const fallback = lists.find((l) => l.isDefault);
  if (!target || target.isDefault || !fallback) return false;
  await db.run("UPDATE items SET listId = ? WHERE listId = ?", [fallback.id, id]);
  await db.run("DELETE FROM lists WHERE id = ?", [id]);
  notifyChange();
  return true;
}
