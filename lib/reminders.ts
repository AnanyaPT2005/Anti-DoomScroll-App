import { defineNotifications } from "@/lib/os/notifications";

/** Local reminders for saved items. Scheduled on this phone; there is no push server. */
export const reminders = defineNotifications({
  reminder: { label: "Item reminders", hiddenPreview: "A saved item is due" },
});
