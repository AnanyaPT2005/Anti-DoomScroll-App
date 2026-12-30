export interface Item {
  id: number;
  title: string;
  url: string | null;
  note: string;
  listId: number;
  /** Epoch milliseconds, or null when no reminder is set. */
  reminderAt: number | null;
  done: boolean;
  openedCount: number;
  lastOpenedAt: number | null;
  createdAt: number;
}

export interface List {
  id: number;
  name: string;
  color: string;
  isDefault: boolean;
}

export interface AppTimer {
  id: number;
  appName: string;
  packageName: string | null;
  dailyLimitMins: number;
  isActive: boolean;
}

export interface UsageLog {
  id: number;
  /** Local day, YYYY-MM-DD. */
  date: string;
  appName: string;
  minutesUsed: number;
  /** How many times the overlay was shown for this app on this day. */
  overlayShown: number;
  /** How many saved items were opened on this day (from the overlay or the library). */
  itemOpened: number;
}

export type SqlValue = string | number | null;

/** The minimal SQLite surface the repositories use; see driver.ts (phone) and driver.web.ts (browser preview). */
export interface Driver {
  exec(sql: string): Promise<void>;
  /** Runs one statement and returns the last inserted row id. */
  run(sql: string, params?: SqlValue[]): Promise<number>;
  all<T>(sql: string, params?: SqlValue[]): Promise<T[]>;
}
