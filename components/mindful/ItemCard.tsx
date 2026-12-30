import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { useCardDepth, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import type { Item, List } from "@/src/data";
import { formatReminder } from "@/src/lib/dates";
import { domainOf } from "@/src/lib/url";

interface ItemCardProps {
  item: Item;
  list?: List;
  /** Opens the item's menu (edit, mark done, delete). Leave off where the card has no menu. */
  onMenu?: (item: Item) => void;
}

export function ListTag({ list }: { list?: List }) {
  if (!list) return null;
  return (
    <View className="flex-row items-center gap-stack">
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: list.color }} />
      <Text className="text-[13px] font-semibold text-muted-foreground">{list.name}</Text>
    </View>
  );
}

/** One saved item, the same wherever it appears. All text is rendered as plain text. */
export function ItemCard({ item, list, onMenu }: ItemCardProps) {
  const colors = useThemeColors();
  const depth = useCardDepth();
  const domain = domainOf(item.url);
  const due = item.reminderAt !== null && item.reminderAt <= Date.now() && !item.done;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.title}${list ? `, ${list.name}` : ""}${item.done ? ", done" : ""}`}
      onPress={() => router.push({ pathname: "/item/[id]", params: { id: String(item.id) } })}
      className="rounded-card bg-card active:opacity-80"
      style={depth}
    >
      <View className="flex-row items-start">
        <View className="flex-1 gap-stack py-inset pl-inset">
          <ListTag list={list} />
          <Text
            className={cn("text-[17px] font-semibold leading-[22px]", item.done && "text-muted-foreground")}
            style={item.done ? { textDecorationLine: "line-through" } : undefined}
          >
            {item.title}
          </Text>
          {item.note ? (
            <Text numberOfLines={2} className="text-[15px] leading-[20px] text-muted-foreground">
              {item.note}
            </Text>
          ) : null}
          {domain || item.reminderAt !== null ? (
            <View className="flex-row flex-wrap items-center gap-x-item gap-y-inline pt-inline">
              {domain ? (
                <View className="flex-row items-center gap-inline">
                  <SymbolView {...symbolProps("link")} size={15} tintColor={colors.mutedForeground} />
                  <Text className="text-[13px] text-muted-foreground">{domain}</Text>
                </View>
              ) : null}
              {item.reminderAt !== null ? (
                <View className="flex-row items-center gap-inline">
                  <SymbolView {...symbolProps(due ? "bell.badge" : "bell")} size={15} tintColor={due ? colors.primary : colors.mutedForeground} />
                  <Text className={cn("text-[13px]", due ? "font-semibold text-primary" : "text-muted-foreground")}>
                    {formatReminder(item.reminderAt)}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
        {onMenu ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`More actions for ${item.title}`}
            onPress={() => onMenu(item)}
            className="h-[48px] w-[48px] items-center justify-center active:opacity-60"
          >
            <SymbolView {...symbolProps("ellipsis")} size={22} tintColor={colors.mutedForeground} />
          </Pressable>
        ) : (
          <View className="w-inset" />
        )}
      </View>
    </Pressable>
  );
}
