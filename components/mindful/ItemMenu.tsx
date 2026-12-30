import { router } from "expo-router";

import { useToast } from "@/components/ui/Toast";
import { deleteItem, type Item, restoreItem, setItemDone } from "@/src/data";

import { ActionSheet } from "./ActionSheet";

/** The menu on an item card: edit, mark done, delete. Delete and done happen at once and can be undone. */
export function ItemMenu({ item, onClose }: { item: Item | null; onClose: () => void }) {
  const toast = useToast();
  if (!item) return null;
  return (
    <ActionSheet
      open
      onClose={onClose}
      title={item.title}
      actions={[
        { label: "Edit", icon: "pencil", onPress: () => router.push({ pathname: "/item-form", params: { id: String(item.id) } }) },
        {
          label: item.done ? "Mark not done" : "Mark done",
          icon: "checkmark.circle",
          onPress: () => {
            void setItemDone(item.id, !item.done);
            toast.show({
              message: item.done ? "Marked not done" : "Marked done",
              action: { label: "Undo", onPress: () => void setItemDone(item.id, item.done) },
            });
          },
        },
        {
          label: "Delete",
          icon: "trash",
          destructive: true,
          onPress: () => {
            void deleteItem(item.id);
            toast.show({ message: "Item deleted", action: { label: "Undo", onPress: () => void restoreItem(item) } });
          },
        },
      ]}
    />
  );
}
