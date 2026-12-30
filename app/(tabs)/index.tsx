import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { AddFab } from "@/components/mindful/Fab";
import { ItemCard } from "@/components/mindful/ItemCard";
import { ItemMenu } from "@/components/mindful/ItemMenu";
import { FAB_ROOM, useTabScreenPadding } from "@/components/mindful/layout";
import { ProgressBar } from "@/components/mindful/ProgressBar";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { useCardDepth } from "@/lib/theme";
import { deleteAllData, getItems, getLists, getTimers, getUsageForDay, hasExamples, type Item, useLive } from "@/src/data";
import { pickOverlayItems } from "@/src/lib/overlayEngine";

export default function HomeScreen() {
  const padding = useTabScreenPadding(FAB_ROOM);
  const depth = useCardDepth();
  const toast = useToast();
  const [menuItem, setMenuItem] = useState<Item | null>(null);
  const timers = useLive(getTimers);
  const usage = useLive(getUsageForDay) ?? {};
  const items = useLive(getItems);
  const lists = useLive(getLists) ?? [];
  const examples = useLive(hasExamples) ?? false;
  const upNext = pickOverlayItems(items ?? [], Date.now(), 3);
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[readable, padding]} contentContainerClassName="px-margin">
        <Text className="text-[15px] text-muted-foreground">{today}</Text>
        <Text accessibilityRole="header" className="text-[34px] font-bold leading-[41px] tracking-tight">
          Today
        </Text>

        <View className="mt-group flex-row items-center justify-between">
          <Text accessibilityRole="header" className="text-[22px] font-bold">
            Tracked apps
          </Text>
        </View>
        {timers && timers.length === 0 ? (
          <View className="mt-item rounded-card bg-card p-inset" style={depth}>
            <Text className="text-[15px] leading-[21px] text-muted-foreground">
              No apps tracked yet. Add one with a daily limit and Mindful will step in when you reach it.
            </Text>
            <Button variant="tinted" className="mt-item" onPress={() => router.push("/timer-form")}>
              Track an app
            </Button>
          </View>
        ) : (
          <View className="mt-item rounded-card bg-card px-inset" style={depth}>
            {(timers ?? []).map((timer, index) => {
              const used = usage[timer.appName] ?? 0;
              const reached = timer.isActive && used >= timer.dailyLimitMins;
              return (
                <Pressable
                  key={timer.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${timer.appName}, ${used} of ${timer.dailyLimitMins} minutes`}
                  onPress={() => router.navigate("/timers")}
                  className="gap-stack py-inset active:opacity-70"
                >
                  {index > 0 ? <View className="absolute left-0 right-0 top-0 h-hairline bg-border" /> : null}
                  <View className="flex-row items-baseline justify-between gap-item">
                    <Text className="flex-1 text-[17px] font-semibold">{timer.appName}</Text>
                    <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                      <Text className={reached ? "text-[15px] font-semibold text-primary" : "text-[15px] font-semibold"}>{used}</Text>
                      {` / ${timer.dailyLimitMins} min`}
                    </Text>
                  </View>
                  <ProgressBar
                    progress={timer.dailyLimitMins > 0 ? used / timer.dailyLimitMins : 0}
                    label={timer.appName}
                    valueText={`${used} of ${timer.dailyLimitMins} minutes`}
                  />
                  {!timer.isActive ? <Text className="text-[13px] text-muted-foreground">Paused</Text> : null}
                  {reached ? <Text className="text-[13px] font-semibold text-primary">Limit reached for today</Text> : null}
                </Pressable>
              );
            })}
          </View>
        )}

        <Text accessibilityRole="header" className="mt-group text-[22px] font-bold">
          Up next
        </Text>
        {items && upNext.length === 0 ? (
          <View className="mt-item rounded-card bg-card p-inset" style={depth}>
            <Text className="text-[15px] leading-[21px] text-muted-foreground">
              Nothing saved yet. Share a link here next time you see something good.
            </Text>
            <Button variant="tinted" className="mt-item" onPress={() => router.push("/item-form")}>
              Add your first item
            </Button>
          </View>
        ) : (
          <View className="mt-item gap-item">
            {upNext.map((item) => (
              <ItemCard key={item.id} item={item} list={lists.find((l) => l.id === item.listId)} onMenu={setMenuItem} />
            ))}
          </View>
        )}

        {examples ? (
          <View className="mt-group flex-row items-center gap-item">
            <Text className="flex-1 text-[13px] leading-[18px] text-muted-foreground">These are examples to get you started.</Text>
            <Button
              variant="ghost"
              onPress={() => {
                void deleteAllData();
                toast.show({ message: "Examples cleared" });
              }}
            >
              Clear examples
            </Button>
          </View>
        ) : null}
      </ScrollView>
      <AddFab />
      <ItemMenu item={menuItem} onClose={() => setMenuItem(null)} />
    </View>
  );
}
