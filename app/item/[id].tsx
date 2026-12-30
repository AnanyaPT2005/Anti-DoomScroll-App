import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ListTag } from "@/components/mindful/ItemCard";
import { HeaderActions } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { deleteItem, getItem, getLists, restoreItem, setItemDone, useLive } from "@/src/data";
import { formatReminder } from "@/src/lib/dates";
import { openItem } from "@/src/lib/openItem";
import { domainOf } from "@/src/lib/url";

export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const itemId = Number(id);
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const toast = useToast();
  // undefined while loading, null when the item no longer exists.
  const item = useLive(() => getItem(itemId), [itemId]);
  const lists = useLive(getLists) ?? [];

  if (item === undefined) return <View className="flex-1 bg-background" />;
  if (item === null) {
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background px-group">
        <Text className="text-center text-[17px] font-semibold">This item is no longer here</Text>
        <Button variant="tinted" onPress={() => router.back()}>
          Go back
        </Button>
      </View>
    );
  }
  const domain = domainOf(item.url);

  return (
    <View className="flex-1 bg-background">
      <HeaderActions
        actions={[
          { icon: "pencil", label: "Edit", onPress: () => router.push({ pathname: "/item-form", params: { id: String(item.id) } }) },
          {
            icon: "trash",
            label: "Delete",
            onPress: () => {
              void deleteItem(item.id);
              router.back();
              toast.show({ message: "Item deleted", action: { label: "Undo", onPress: () => void restoreItem(item) } });
            },
          },
        ]}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingBottom: insets.bottom + space.group }]}
        contentContainerClassName="gap-item px-margin pt-stack"
      >
        <ListTag list={lists.find((l) => l.id === item.listId)} />
        <Text
          accessibilityRole="header"
          selectable
          className="text-[28px] font-bold leading-[34px]"
          style={item.done ? { textDecorationLine: "line-through" } : undefined}
        >
          {item.title}
        </Text>
        {item.note ? (
          <Text selectable className="text-[17px] leading-[24px]">
            {item.note}
          </Text>
        ) : null}

        <View className="mt-stack gap-item">
          {item.url ? (
            <View className="flex-row items-start gap-item">
              <SymbolView {...symbolProps("link")} size={20} tintColor={colors.mutedForeground} />
              <View className="flex-1">
                <Text className="text-[15px] font-semibold">{domain}</Text>
                <Text selectable className="text-[13px] leading-[18px] text-muted-foreground">
                  {item.url}
                </Text>
              </View>
            </View>
          ) : null}
          {item.reminderAt !== null ? (
            <View className="flex-row items-center gap-item">
              <SymbolView {...symbolProps("bell")} size={20} tintColor={colors.mutedForeground} />
              <Text className="flex-1 text-[15px]">Reminder: {formatReminder(item.reminderAt)}</Text>
            </View>
          ) : null}
          <View className="flex-row items-center gap-item">
            <SymbolView {...symbolProps("eye")} size={20} tintColor={colors.mutedForeground} />
            <Text className="flex-1 text-[15px] text-muted-foreground">
              {item.openedCount === 0 ? "Not opened yet" : item.openedCount === 1 ? "Opened once" : `Opened ${item.openedCount} times`}
            </Text>
          </View>
        </View>

        <View className="mt-margin gap-item">
          {item.url ? (
            <Button className="min-h-[52px]" onPress={() => void openItem(item)}>
              Open link
            </Button>
          ) : null}
          <Button variant="tinted" className="min-h-[52px]" onPress={() => void setItemDone(item.id, !item.done)}>
            {item.done ? "Mark not done" : "Mark done"}
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
