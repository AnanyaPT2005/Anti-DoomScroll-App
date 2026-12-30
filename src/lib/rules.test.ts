import { describe, expect, test } from "bun:test";

import type { Item } from "../data/types";
import { parseBackup } from "./backup";
import { isLimitReached, overlayThreshold } from "./limits";
import { pickOverlayItems } from "./overlayEngine";
import { currentStreak } from "./streak";
import { domainOf, normalizeUrl, parseSharedText, resolveTitle } from "./url";

const NOW = 1_800_000_000_000;
const item = (id: number, patch: Partial<Item> = {}): Item => ({
  id,
  title: `Item ${id}`,
  url: null,
  note: "",
  listId: 1,
  reminderAt: null,
  done: false,
  openedCount: 0,
  lastOpenedAt: null,
  createdAt: NOW - 1000 * id,
  ...patch,
});

describe("overlay item selection", () => {
  test("due reminders come first, then the least recently opened", () => {
    const picked = pickOverlayItems(
      [
        item(1, { lastOpenedAt: NOW - 10 }),
        item(2, { lastOpenedAt: NOW - 5000 }),
        item(3, { reminderAt: NOW - 60_000 }),
        item(4, { reminderAt: NOW + 60_000, lastOpenedAt: NOW - 900 }),
        item(5),
      ],
      NOW,
    );
    expect(picked.map((i) => i.id)).toEqual([3, 5, 2, 4, 1]);
  });

  test("shows at most five items and never one that is done", () => {
    const items = [1, 2, 3, 4, 5, 6, 7].map((id) => item(id, { done: id === 2 }));
    const picked = pickOverlayItems(items, NOW);
    expect(picked).toHaveLength(5);
    expect(picked.some((i) => i.id === 2)).toBe(false);
  });

  test("a done item with a due reminder is not offered", () => {
    expect(pickOverlayItems([item(1, { done: true, reminderAt: NOW - 1 })], NOW)).toEqual([]);
  });
});

describe("links", () => {
  test("only http and https are allowed", () => {
    expect(normalizeUrl("https://example.com/a?b=1")).toBe("https://example.com/a?b=1");
    expect(normalizeUrl("http://example.com")).toBe("http://example.com");
    expect(normalizeUrl("example.com/page")).toBe("https://example.com/page");
  });

  test("javascript:, data: and other schemes are rejected", () => {
    for (const bad of ["javascript:alert(1)", "JAVASCRIPT:alert(1)", "data:text/html,<b>x</b>", "file:///etc/passwd", "intent://x#Intent;end", "  javascript:void(0)", "https://bank.com@evil.example", "not a link", ""]) {
      expect(normalizeUrl(bad)).toBeNull();
    }
  });

  test("an empty title is filled from the link's domain", () => {
    expect(resolveTitle("", "https://www.youtube.com/watch?v=abc")).toBe("youtube.com");
    expect(resolveTitle("  My title ", "https://www.youtube.com/watch?v=abc")).toBe("My title");
    expect(domainOf("https://m.imdb.com:443/title/1")).toBe("m.imdb.com");
  });

  test("shared text is split into a title and its link", () => {
    expect(parseSharedText("Great talk https://youtu.be/abc123")).toEqual({ title: "Great talk", url: "https://youtu.be/abc123" });
    expect(parseSharedText("https://www.instagram.com/p/xyz/")).toEqual({ title: "instagram.com", url: "https://www.instagram.com/p/xyz/" });
    expect(parseSharedText("javascript:alert(1)").url).toBeNull();
  });
});

describe("daily limit", () => {
  test("the overlay shows when used minutes reach the limit", () => {
    expect(isLimitReached({ usedMins: 25, dailyLimitMins: 30, isActive: true })).toBe(false);
    expect(isLimitReached({ usedMins: 30, dailyLimitMins: 30, isActive: true })).toBe(true);
    expect(isLimitReached({ usedMins: 45, dailyLimitMins: 30, isActive: true })).toBe(true);
  });

  test("5 more minutes moves the threshold by five", () => {
    expect(overlayThreshold(30, 5)).toBe(35);
    expect(isLimitReached({ usedMins: 30, dailyLimitMins: 30, snoozedMins: 5, isActive: true })).toBe(false);
    expect(isLimitReached({ usedMins: 35, dailyLimitMins: 30, snoozedMins: 5, isActive: true })).toBe(true);
  });

  test("a timer that is switched off never shows the overlay", () => {
    expect(isLimitReached({ usedMins: 90, dailyLimitMins: 30, isActive: false })).toBe(false);
  });
});

describe("streak", () => {
  const today = new Date(2026, 11, 30);
  test("counts days in a row ending today", () => {
    expect(currentStreak(new Set(["2026-12-30", "2026-12-29", "2026-12-28", "2026-12-26"]), today)).toBe(3);
  });
  test("today not yet active does not break yesterday's run", () => {
    expect(currentStreak(new Set(["2026-12-29", "2026-12-28"]), today)).toBe(2);
  });
  test("a gap ends the streak", () => {
    expect(currentStreak(new Set(["2026-12-27"]), today)).toBe(0);
  });
});

describe("backup import", () => {
  test("drops unsafe links and refuses other files", () => {
    const backup = parseBackup(
      JSON.stringify({
        app: "mindful",
        lists: [{ id: 1, name: "Watch", color: "#534AB7", isDefault: true }],
        items: [
          { id: 1, title: "Bad", url: "javascript:alert(1)", listId: 1 },
          { id: 2, title: "Good", url: "https://example.com", listId: 99 },
        ],
      }),
    );
    expect(backup.items[0].url).toBeNull();
    expect(backup.items[1].url).toBe("https://example.com");
    expect(backup.items[1].listId).toBe(1);
    expect(() => parseBackup("{}")).toThrow();
    expect(() => parseBackup("nope")).toThrow();
  });
});
