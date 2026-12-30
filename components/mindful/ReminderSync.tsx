import { router } from "expo-router";

import { NotificationPrimer } from "@/components/os/NotificationPrimer";
import { reminders } from "@/lib/reminders";
import { getItems, useLive } from "@/src/data";

/**
 * Keeps the phone's scheduled notifications equal to the reminders on items that are not done: editing a reminder
 * reschedules it, and deleting or finishing the item cancels it.
 */
export function ReminderSync() {
  const items = useLive(getItems) ?? [];
  const now = Date.now();
  const upcoming = items.filter((i) => !i.done && i.reminderAt !== null && i.reminderAt > now);
  reminders.useSchedule(
    upcoming.map((i) => ({
      id: String(i.id),
      kind: "reminder" as const,
      title: i.title,
      body: i.note || undefined,
      at: new Date(i.reminderAt as number),
    })),
  );
  reminders.useAction("reminder", ({ id }) => {
    router.push({ pathname: "/item/[id]", params: { id } });
  });
  return (
    <NotificationPrimer
      when={upcoming.length > 0}
      symbol="bell"
      title="Reminders for what you saved"
      body="Mindful can remind you about an item at the time you chose. Reminders are created on this phone only."
    />
  );
}
