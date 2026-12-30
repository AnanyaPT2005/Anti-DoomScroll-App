import { getSnoozedMins } from "../data/settings";
import type { AppTimer } from "../data/types";
import { addMinutes, recordOverlayShown } from "../data/usageLog";
import { getAppUsage, showOverlay } from "../native";
import { isLimitReached } from "./limits";

/**
 * Adds simulated minutes to a tracked app and shows the overlay when its daily limit is reached.
 * Returns true when the overlay was shown.
 */
export async function simulateUsage(timer: AppTimer, minutes: number): Promise<boolean> {
  await addMinutes(timer.appName, minutes);
  const usedMins = await getAppUsage({ appName: timer.appName, packageName: timer.packageName });
  const snoozedMins = await getSnoozedMins(timer.id);
  if (!isLimitReached({ usedMins, dailyLimitMins: timer.dailyLimitMins, snoozedMins, isActive: timer.isActive })) return false;
  await recordOverlayShown(timer.appName);
  showOverlay({ timerId: timer.id });
  return true;
}
