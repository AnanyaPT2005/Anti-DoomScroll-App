/**
 * The seam to native Android code. Everything here is a stub for v1: usage is simulated from the usage log and the
 * "overlay" is a screen inside Mindful. Replace the bodies with a native module (UsageStatsManager, the
 * SYSTEM_ALERT_WINDOW permission, a system overlay window) and the rest of the app keeps working unchanged.
 */
import { router } from "expo-router";

import { getMinutesUsed } from "../data/usageLog";

export interface AppUsageQuery {
  /** The name shown in Mindful, such as "Instagram". */
  appName: string;
  /** The Android package, such as "com.instagram.android". Unused until real tracking lands. */
  packageName?: string | null;
}

/** Minutes the app was used today. STUB: reads the simulated minutes added with "+5 min". */
export async function getAppUsage(query: AppUsageQuery): Promise<number> {
  return getMinutesUsed(query.appName);
}

/** Asks for permission to draw over other apps. STUB: the in-app overlay needs none, so this resolves true. */
export async function requestOverlayPermission(): Promise<boolean> {
  return true;
}

export interface ShowOverlayOptions {
  /** The tracked app whose limit was reached; omit for a preview. */
  timerId?: number;
  /** A preview from Settings: nothing is counted in the statistics. */
  preview?: boolean;
}

/** Shows the "Taking a breath?" overlay. STUB: opens the full-screen overlay screen inside Mindful. */
export function showOverlay(options: ShowOverlayOptions = {}): void {
  router.push({
    pathname: "/overlay",
    params: { timerId: options.timerId === undefined ? "" : String(options.timerId), preview: options.preview ? "1" : "" },
  });
}
