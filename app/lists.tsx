import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useCardDepth, useThemeColors } from "@/lib/theme";
import { getItems, getLists, useLive } from "@/src/data";

export default function ListsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const depth = useCardDepth();
  const lists = useLive(getLists) ?? [];
  const items = useLive(getItems) ?? [];

  return (
    <FlatList
      className="flex-1 bg-background"
      data={lists}
      keyExtractor={(list) => String(list.id)}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingBottom: insets.bottom + space.group }]}
      contentContainerClassName="px-margin pt-stack"
      ItemSeparatorComponent={() => <View className="h-stack" />}
      renderItem={({ item: list }) => {
        const count = items.filter((i) => i.listId === list.id).length;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${list.name}, ${count} items. Edit`}
            onPress={() => router.push({ pathname: "/list-form", params: { id: String(list.id) } })}
            className="min-h-[60px] flex-row items-center gap-item rounded-card bg-card px-inset active:opacity-80"
            style={depth}
          >
            <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: list.color }} />
            <View className="flex-1 py-item">
              <Text className="text-[17px] font-semibold">{list.name}</Text>
              <Text className="text-[13px] text-muted-foreground">
                {count === 1 ? "1 item" : `${count} items`}
                {list.isDefault ? " · Default" : ""}
              </Text>
            </View>
            <SymbolView {...symbolProps("chevron.right")} size={18} tintColor={colors.mutedForeground} />
          </Pressable>
        );
      }}
      ListFooterComponent={
        <Button className="mt-margin min-h-[52px]" onPress={() => router.push("/list-form")}>
          New list
        </Button>
      }
    />
  );
}
