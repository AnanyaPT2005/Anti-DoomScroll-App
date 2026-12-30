import { SymbolView } from "expo-symbols";
import { ScrollView, View } from "react-native";

import { useTabScreenPadding } from "@/components/mindful/layout";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useCardDepth, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { getItems, getUsageLog, useLive } from "@/src/data";
import { lastDays } from "@/src/lib/dates";
import { currentStreak } from "@/src/lib/streak";

const CHART_HEIGHT = 120;

function Figure({ value, label }: { value: number; label: string }) {
  return (
    <View className="flex-1">
      <Text className="text-[28px] font-bold leading-[34px]" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Text className="text-[13px] leading-[17px] text-muted-foreground">{label}</Text>
    </View>
  );
}

export default function StatsScreen() {
  const padding = useTabScreenPadding();
  const depth = useCardDepth();
  const colors = useThemeColors();
  const log = useLive(getUsageLog) ?? [];
  const items = useLive(getItems) ?? [];

  const overlays = log.reduce((sum, row) => sum + row.overlayShown, 0);
  const opened = log.reduce((sum, row) => sum + row.itemOpened, 0);
  const completed = items.filter((i) => i.done).length;

  const days = lastDays(7).map((date) => {
    const rows = log.filter((row) => row.date === date);
    const [year, month, day] = date.split("-").map(Number);
    return {
      date,
      label: new Date(year, month - 1, day).toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2),
      overlays: rows.reduce((sum, row) => sum + row.overlayShown, 0),
      opened: rows.reduce((sum, row) => sum + row.itemOpened, 0),
    };
  });
  const active = new Set(log.filter((row) => row.itemOpened > 0).map((row) => row.date));
  const streak = currentStreak(active);
  const peak = Math.max(1, ...days.map((d) => Math.max(d.overlays, d.opened)));

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[readable, padding]} contentContainerClassName="px-margin">
      <Text accessibilityRole="header" className="text-[34px] font-bold leading-[41px] tracking-tight">
        Stats
      </Text>

      <View className="mt-margin rounded-card bg-card p-inset" style={depth}>
        <View className="flex-row items-center gap-item">
          <SymbolView {...symbolProps("flame.fill")} size={28} tintColor={colors.primary} />
          <View className="flex-1">
            <Text className="text-[22px] font-bold">{streak === 1 ? "1-day streak" : `${streak}-day streak`}</Text>
            <Text className="text-[15px] text-muted-foreground">
              {streak > 0 ? "Days in a row you opened something you saved." : "Open a saved item today to start one."}
            </Text>
          </View>
        </View>
        <View className="mt-inset flex-row justify-between" accessibilityLabel={`${days.filter((d) => active.has(d.date)).length} of the last 7 days`}>
          {days.map((d) => (
            <View key={d.date} className="items-center gap-inline">
              <View className={cn("h-[32px] w-[32px] items-center justify-center rounded-full", active.has(d.date) ? "bg-primary" : "bg-secondary")}>
                {active.has(d.date) ? <SymbolView {...symbolProps("checkmark")} size={18} tintColor={colors.primaryForeground} /> : null}
              </View>
              <Text className="text-[13px] text-muted-foreground">{d.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className="mt-item flex-row gap-item rounded-card bg-card p-inset" style={depth}>
        <Figure value={overlays} label="Overlays shown" />
        <Figure value={opened} label="Items opened" />
        <Figure value={completed} label="Items completed" />
      </View>

      <Text accessibilityRole="header" className="mt-group text-[22px] font-bold">
        Last 7 days
      </Text>
      <View className="mt-item rounded-card bg-card p-inset" style={depth}>
        <View className="flex-row items-end justify-between" style={{ height: CHART_HEIGHT }}>
          {days.map((d) => (
            <View
              key={d.date}
              accessible
              accessibilityLabel={`${d.label}: ${d.overlays} overlays shown, ${d.opened} items opened`}
              className="flex-1 flex-row items-end justify-center gap-[3px]"
            >
              <View className="w-[10px] rounded-t-[5px] bg-primary/30" style={{ height: Math.max(3, (d.overlays / peak) * CHART_HEIGHT) }} />
              <View className="w-[10px] rounded-t-[5px] bg-primary" style={{ height: Math.max(3, (d.opened / peak) * CHART_HEIGHT) }} />
            </View>
          ))}
        </View>
        <View className="mt-stack flex-row justify-between">
          {days.map((d) => (
            <Text key={d.date} className="flex-1 text-center text-[13px] text-muted-foreground">
              {d.label}
            </Text>
          ))}
        </View>
        <View className="mt-inset flex-row gap-inset">
          <View className="flex-row items-center gap-stack">
            <View className="h-[10px] w-[10px] rounded-full bg-primary/30" />
            <Text className="text-[13px] text-muted-foreground">Overlays shown</Text>
          </View>
          <View className="flex-row items-center gap-stack">
            <View className="h-[10px] w-[10px] rounded-full bg-primary" />
            <Text className="text-[13px] text-muted-foreground">Items opened</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
