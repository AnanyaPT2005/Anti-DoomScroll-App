import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Pressable, Switch, View } from "react-native";

import { ActionSheet } from "@/components/mindful/ActionSheet";
import { useTabScreenPadding } from "@/components/mindful/layout";
import { ProgressBar } from "@/components/mindful/ProgressBar";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useCardDepth, useThemeColors } from "@/lib/theme";
import { type AppTimer, deleteTimer, getTimers, getUsageForDay, restoreTimer, setTimerActive, useLive } from "@/src/data";
import { simulateUsage } from "@/src/lib/usageMonitor";

export default function TimersScreen() {
  const padding = useTabScreenPadding();
  const colors = useThemeColors();
  const depth = useCardDepth();
  const toast = useToast();
  const timers = useLive(getTimers);
  const usage = useLive(getUsageForDay) ?? {};
  const [menu, setMenu] = useState<AppTimer | null>(null);

  return (
    <View className="flex-1 bg-background">
      <FlatList
        data={timers ?? []}
        keyExtractor={(timer) => String(timer.id)}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, padding]}
        contentContainerClassName="px-margin"
        ItemSeparatorComponent={() => <View className="h-item" />}
        ListHeaderComponent={
          <View className="pb-inset">
            <Text accessibilityRole="header" className="text-[34px] font-bold leading-[41px] tracking-tight">
              Timers
            </Text>
            <Text className="mt-inline text-[15px] leading-[21px] text-muted-foreground">
              Usage is simulated for now. Tap +5 min to add time and see what happens at the limit.
            </Text>
          </View>
        }
        renderItem={({ item: timer }) => {
          const used = usage[timer.appName] ?? 0;
          return (
            <View className="gap-item rounded-card bg-card p-inset" style={depth}>
              <View className="flex-row items-center gap-item">
                <View className="flex-1">
                  <Text className="text-[17px] font-semibold">{timer.appName}</Text>
                  <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                    {used} of {timer.dailyLimitMins} min today
                  </Text>
                </View>
                <Switch
                  accessibilityLabel={`Track ${timer.appName}`}
                  value={timer.isActive}
                  onValueChange={(on) => void setTimerActive(timer.id, on)}
                  trackColor={{ true: colors.primary }}
                />
              </View>
              <ProgressBar
                progress={timer.dailyLimitMins > 0 ? used / timer.dailyLimitMins : 0}
                label={timer.appName}
                valueText={`${used} of ${timer.dailyLimitMins} minutes`}
              />
              <View className="flex-row items-center justify-between">
                <Button variant="tinted" accessibilityLabel={`Add 5 minutes to ${timer.appName}`} onPress={() => void simulateUsage(timer, 5)}>
                  +5 min
                </Button>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`More actions for ${timer.appName}`}
                  onPress={() => setMenu(timer)}
                  className="h-[44px] w-[44px] items-center justify-center active:opacity-60"
                >
                  <SymbolView {...symbolProps("ellipsis")} size={22} tintColor={colors.mutedForeground} />
                </Pressable>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          timers ? (
            <View className="items-center gap-item px-inset pt-group">
              <Text className="text-center text-[17px] font-semibold">No apps tracked yet</Text>
              <Text className="text-center text-[15px] leading-[21px] text-muted-foreground">
                Pick an app that eats your time and give it a daily limit.
              </Text>
            </View>
          ) : undefined
        }
        ListFooterComponent={
          <Button className="mt-margin" onPress={() => router.push("/timer-form")}>
            Track an app
          </Button>
        }
      />
      <ActionSheet
        open={menu !== null}
        onClose={() => setMenu(null)}
        title={menu?.appName}
        actions={
          menu
            ? [
                { label: "Edit", icon: "pencil", onPress: () => router.push({ pathname: "/timer-form", params: { id: String(menu.id) } }) },
                {
                  label: "Delete",
                  icon: "trash",
                  destructive: true,
                  onPress: () => {
                    void deleteTimer(menu.id);
                    toast.show({ message: `${menu.appName} removed`, action: { label: "Undo", onPress: () => void restoreTimer(menu) } });
                  },
                },
              ]
            : []
        }
      />
    </View>
  );
}
