export const SNOOZE_MINUTES = 5;

/** Minutes of use today at which the overlay appears: the daily limit plus any "5 more minutes" taken today. */
export function overlayThreshold(dailyLimitMins: number, snoozedMins: number): number {
  return dailyLimitMins + Math.max(0, snoozedMins);
}

/** True when a tracked app has reached its limit. A paused timer never shows the overlay. */
export function isLimitReached(input: { usedMins: number; dailyLimitMins: number; snoozedMins?: number; isActive: boolean }): boolean {
  if (!input.isActive || input.dailyLimitMins <= 0) return false;
  return input.usedMins >= overlayThreshold(input.dailyLimitMins, input.snoozedMins ?? 0);
}
