import { lastDays } from "../lib/dates";
import type { Driver } from "./types";

export const DEFAULT_LISTS = [
  { name: "Watch", color: "#534AB7" },
  { name: "Read", color: "#2B7A78" },
  { name: "Work", color: "#B5651D" },
  { name: "Hobbies", color: "#A8437F" },
] as const;

export const LIST_COLORS = ["#534AB7", "#2B7A78", "#B5651D", "#A8437F", "#3A6EA5", "#5E8C31", "#B23A48", "#6B6B7B"] as const;

export async function seedDefaultLists(db: Driver) {
  for (const list of DEFAULT_LISTS) {
    await db.run("INSERT INTO lists (name, color, isDefault) VALUES (?, ?, 1)", [list.name, list.color]);
  }
}

/** A first-launch set of examples, so every screen has something in it. Cleared with one tap from Home. */
export async function seedExamples(db: Driver) {
  const lists = await db.all<{ id: number; name: string }>("SELECT id, name FROM lists");
  const id = (name: string) => lists.find((l) => l.name === name)?.id ?? lists[0].id;
  const now = Date.now();
  const hour = 3600_000;
  const day = 24 * hour;
  const items: [string, string | null, string, string, number | null, number, number | null, number][] = [
    ["Perfect Days", "https://www.imdb.com/title/tt27503384/", "Asha said it is the calmest film she has seen all year.", "Watch", now - hour, 0, null, now - 9 * day],
    ["How to do nothing", "https://www.goodreads.com/book/show/42771901", "Chapter 2 onwards. Bring a pencil.", "Read", null, 1, now - 6 * day, now - 12 * day],
    ["The case for slow software", "https://craigmod.com/essays/fast_software/", "", "Read", now + 20 * hour, 0, null, now - 3 * day],
    ["Sketch the reading-nook shelf", null, "Measure the alcove first: roughly 80 cm wide.", "Hobbies", null, 2, now - 2 * day, now - 15 * day],
    ["Draft the quarterly review notes", null, "Three wins, one thing to change.", "Work", now + 3 * day, 0, null, now - day],
    ["Sourdough for beginners", "https://www.youtube.com/watch?v=2FVfJTGpXnU", "", "Hobbies", null, 0, null, now - 5 * day],
  ];
  for (const [title, url, note, list, reminderAt, openedCount, lastOpenedAt, createdAt] of items) {
    await db.run(
      "INSERT INTO items (title, url, note, listId, reminderAt, done, openedCount, lastOpenedAt, createdAt) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)",
      [title, url, note, id(list), reminderAt, openedCount, lastOpenedAt, createdAt],
    );
  }
  await db.run(
    "INSERT INTO items (title, url, note, listId, reminderAt, done, openedCount, lastOpenedAt, createdAt) VALUES (?, ?, ?, ?, NULL, 1, 1, ?, ?)",
    ["Call the bike shop about the tune-up", null, "", id("Hobbies"), now - 4 * day, now - 8 * day],
  );
  await db.run("INSERT INTO appTimers (appName, packageName, dailyLimitMins, isActive) VALUES (?, ?, ?, 1)", ["Instagram", "com.instagram.android", 30]);
  await db.run("INSERT INTO appTimers (appName, packageName, dailyLimitMins, isActive) VALUES (?, ?, ?, 1)", ["YouTube", "com.google.android.youtube", 45]);
  // A believable week: [Instagram minutes, overlays, opened], [YouTube minutes, overlays, opened]; today is part-way through.
  const week: [number, number, number, number, number, number][] = [
    [35, 1, 1, 30, 0, 0],
    [20, 0, 0, 50, 1, 0],
    [40, 2, 1, 45, 1, 1],
    [10, 0, 0, 25, 0, 0],
    [30, 1, 1, 55, 2, 1],
    [45, 2, 2, 20, 0, 0],
    [20, 0, 0, 15, 0, 0],
  ];
  const days = lastDays(7);
  for (let i = 0; i < days.length; i++) {
    const [ig, igShown, igOpened, yt, ytShown, ytOpened] = week[i];
    await db.run("INSERT INTO usageLog (date, appName, minutesUsed, overlayShown, itemOpened) VALUES (?, ?, ?, ?, ?)", [days[i], "Instagram", ig, igShown, igOpened]);
    await db.run("INSERT INTO usageLog (date, appName, minutesUsed, overlayShown, itemOpened) VALUES (?, ?, ?, ?, ?)", [days[i], "YouTube", yt, ytShown, ytOpened]);
  }
  await db.run("INSERT OR REPLACE INTO settings (key, value) VALUES ('examples', '1')");
}
