import { router } from "expo-router";
import { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, SectionList, View } from "react-native";

import { Chip } from "@/components/mindful/Chip";
import { AddFab } from "@/components/mindful/Fab";
import { ItemCard } from "@/components/mindful/ItemCard";
import { ItemMenu } from "@/components/mindful/ItemMenu";
import { FAB_ROOM, useTabScreenPadding } from "@/components/mindful/layout";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";
import { getItems, getLists, type Item, type List, useLive } from "@/src/data";
import { domainOf } from "@/src/lib/url";

type Filter = "all" | "done" | number;

export default function LibraryScreen() {
  const padding = useTabScreenPadding(FAB_ROOM);
  const items = useLive(getItems);
  const lists = useLive(getLists) ?? [];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [menuItem, setMenuItem] = useState<Item | null>(null);

  const sections = useMemo(() => {
    const words = query.trim().toLowerCase();
    const shown = (items ?? []).filter((item) => {
      if (filter === "done" && !item.done) return false;
      if (typeof filter === "number" && item.listId !== filter) return false;
      if (!words) return true;
      return [item.title, item.note, domainOf(item.url) ?? ""].some((field) => field.toLowerCase().includes(words));
    });
    return lists
      .map((list) => ({ list, data: shown.filter((i) => i.listId === list.id) }))
      .filter((section) => section.data.length > 0);
  }, [items, lists, query, filter]);

  const empty = items !== undefined && sections.length === 0;
  const nothingSaved = items !== undefined && items.length === 0;

  const header = (
    <View className="gap-item pb-stack">
      <View className="flex-row items-end justify-between">
        <Text accessibilityRole="header" className="text-[34px] font-bold leading-[41px] tracking-tight">
          Library
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/lists")}
          className="min-h-[44px] min-w-[44px] items-end justify-center active:opacity-60"
        >
          <Text className="text-[17px] font-medium text-primary">Edit lists</Text>
        </Pressable>
      </View>
      <Input
        value={query}
        onChangeText={setQuery}
        placeholder="Search titles, notes and links"
        accessibilityLabel="Search your library"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        className="-mx-margin"
        contentContainerClassName="gap-stack px-margin"
      >
        <Chip label="All" selected={filter === "all"} onPress={() => setFilter("all")} />
        {lists.map((list: List) => (
          <Chip key={list.id} label={list.name} dot={list.color} selected={filter === list.id} onPress={() => setFilter(list.id)} />
        ))}
        <Chip label="Done" selected={filter === "done"} onPress={() => setFilter("done")} />
      </ScrollView>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <SectionList
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          stickySectionHeadersEnabled={false}
          contentContainerStyle={[readable, padding, { paddingHorizontal: space.margin }]}
          ListHeaderComponent={header}
          renderSectionHeader={({ section }) => (
            <View className="flex-row items-center gap-stack pb-stack pt-inset">
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: section.list.color }} />
              <Text accessibilityRole="header" className="flex-1 text-[17px] font-bold">
                {section.list.name}
              </Text>
              <Text className="text-[15px] text-muted-foreground">{section.data.length}</Text>
            </View>
          )}
          renderItem={({ item }) => <ItemCard item={item} onMenu={setMenuItem} />}
          ItemSeparatorComponent={() => <View className="h-item" />}
          ListEmptyComponent={
            empty ? (
              <View className="items-center gap-item px-inset pt-pause">
                <Text className="text-center text-[17px] font-semibold">{nothingSaved ? "Nothing saved yet" : "No matches"}</Text>
                <Text className="text-center text-[15px] leading-[21px] text-muted-foreground">
                  {nothingSaved
                    ? "Share a link here next time you see something good."
                    : "Nothing in your library fits that search or filter."}
                </Text>
                {nothingSaved ? (
                  <Button className="mt-stack" onPress={() => router.push("/item-form")}>
                    Add your first item
                  </Button>
                ) : (
                  <Button
                    variant="tinted"
                    className="mt-stack"
                    onPress={() => {
                      setQuery("");
                      setFilter("all");
                    }}
                  >
                    Show everything
                  </Button>
                )}
              </View>
            ) : undefined
          }
        />
        <AddFab />
        <ItemMenu item={menuItem} onClose={() => setMenuItem(null)} />
      </View>
    </KeyboardAvoidingView>
  );
}
