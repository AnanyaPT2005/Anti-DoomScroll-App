import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { overlayPalette as o, radius, space } from "@/lib/theme";
import { getItems, getLists, getTimer, getUsageForDay, setItemDone, setSnoozedMins, useLive } from "@/src/data";
import { formatReminder } from "@/src/lib/dates";
import { SNOOZE_MINUTES } from "@/src/lib/limits";
import { openItem } from "@/src/lib/openItem";
import { pickOverlayItems } from "@/src/lib/overlayEngine";
import { domainOf } from "@/src/lib/url";

/**
 * The "Taking a breath?" screen, shown when a tracked app reaches its daily limit. It never blocks: every button
 * lets the person carry on. Opened by `showOverlay` in src/native.
 */
export default function OverlayScreen() {
  const params = useLocalSearchParams<{ timerId?: string; preview?: string }>();
  const timerId = params.timerId ? Number(params.timerId) : null;
  const preview = params.preview === "1";
  const insets = useSafeAreaInsets();
  const items = useLive(getItems);
  const lists = useLive(getLists) ?? [];
  const timer = useLive(() => (timerId === null ? Promise.resolve(null) : getTimer(timerId)), [timerId]);
  const usage = useLive(getUsageForDay) ?? {};
  // Chosen once when the overlay opens, so cards do not reshuffle while it is read.
  const [pickedIds, setPickedIds] = useState<number[] | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    if (items === undefined || pickedIds !== null) return;
    const picked = pickOverlayItems(items).map((i) => i.id);
    setPickedIds(picked);
    setSelectedId(picked[0] ?? null);
  }, [items, pickedIds]);

  const shown = useMemo(
    () => (pickedIds ?? []).flatMap((id) => (items ?? []).filter((i) => i.id === id && !i.done)),
    [pickedIds, items],
  );
  const selected = shown.find((i) => i.id === selectedId) ?? shown[0] ?? null;
  const used = timer ? (usage[timer.appName] ?? 0) : 0;

  const close = () => router.back();
  const snooze = async () => {
    // The overlay returns once five more minutes have been used.
    if (timer && !preview) await setSnoozedMins(timer.id, Math.max(0, used - timer.dailyLimitMins) + SNOOZE_MINUTES);
    close();
  };

  const quiet = { minHeight: 52, borderRadius: radius.control, backgroundColor: o.quiet, alignItems: "center", justifyContent: "center", paddingHorizontal: space.inset } as const;
  const quietLabel = { color: o.text, fontSize: 17, fontWeight: "600" } as const;

  return (
    <View style={{ flex: 1, backgroundColor: o.ground }}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[readable, { paddingTop: insets.top + space.pause, paddingHorizontal: space.margin, paddingBottom: space.margin, gap: space.item }]}
      >
        <SymbolView {...symbolProps("leaf.fill")} size={34} tintColor={o.accent} />
        <Text accessibilityRole="header" style={{ color: o.text, fontSize: 34, lineHeight: 41, fontWeight: "700", letterSpacing: -0.4 }}>
          Taking a breath?
        </Text>
        <Text style={{ color: o.muted, fontSize: 17, lineHeight: 24, marginBottom: space.inset }}>
          {timer
            ? `You've spent ${used} minutes on ${timer.appName} today. Here's something you saved for a moment like this.`
            : "This is what appears when a daily limit is reached. Here's something you saved for a moment like this."}
        </Text>

        {items !== undefined && shown.length === 0 ? (
          <View style={{ backgroundColor: o.surface, borderRadius: radius.card, padding: space.margin }}>
            <Text style={{ color: o.text, fontSize: 17, lineHeight: 24 }}>
              Nothing saved yet. Share a link here next time you see something good.
            </Text>
          </View>
        ) : (
          shown.map((item) => {
            const isSelected = item.id === selected?.id;
            const list = lists.find((l) => l.id === item.listId);
            const domain = domainOf(item.url);
            const due = item.reminderAt !== null && item.reminderAt <= Date.now();
            return (
              <Pressable
                key={item.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${item.title}${list ? `, ${list.name}` : ""}`}
                onPress={() => setSelectedId(item.id)}
                className="active:opacity-80"
                style={{
                  backgroundColor: isSelected ? o.surfaceSelected : o.surface,
                  borderRadius: radius.card,
                  borderWidth: 2,
                  borderColor: isSelected ? o.ring : "transparent",
                  padding: space.inset,
                  gap: space.inline,
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: space.stack }}>
                  {list ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: o.accent }} /> : null}
                  <Text style={{ color: o.muted, fontSize: 13, fontWeight: "600", flex: 1 }}>
                    {[list?.name, due && item.reminderAt !== null ? `Due ${formatReminder(item.reminderAt)}` : null].filter(Boolean).join("  ·  ")}
                  </Text>
                </View>
                <Text style={{ color: o.text, fontSize: 17, lineHeight: 22, fontWeight: "600" }}>{item.title}</Text>
                {item.note ? (
                  <Text numberOfLines={2} style={{ color: o.muted, fontSize: 15, lineHeight: 20 }}>
                    {item.note}
                  </Text>
                ) : null}
                {domain ? <Text style={{ color: o.muted, fontSize: 13 }}>{domain}</Text> : null}
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <View style={[readable, { paddingHorizontal: space.margin, paddingTop: space.item, paddingBottom: insets.bottom + space.inset, gap: space.item }]}>
        {selected ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => void openItem(selected, { appName: preview ? undefined : timer?.appName, replace: true })}
            className="active:opacity-80"
            style={{ minHeight: 56, borderRadius: radius.control, backgroundColor: o.accent, alignItems: "center", justifyContent: "center" }}
          >
            <Text style={{ color: o.onAccent, fontSize: 17, fontWeight: "700" }}>Open item</Text>
          </Pressable>
        ) : null}
        <View style={{ flexDirection: "row", gap: space.item }}>
          {selected ? (
            <Pressable accessibilityRole="button" onPress={() => void setItemDone(selected.id, true)} className="active:opacity-80" style={[quiet, { flex: 1 }]}>
              <Text style={quietLabel}>Mark done</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" onPress={() => void snooze()} className="active:opacity-80" style={[quiet, { flex: 1 }]}>
            <Text style={quietLabel}>5 more minutes</Text>
          </Pressable>
        </View>
        <Pressable accessibilityRole="button" onPress={close} className="min-h-[48px] items-center justify-center active:opacity-60">
          <Text style={{ color: o.muted, fontSize: 17, fontWeight: "500" }}>Dismiss</Text>
        </Pressable>
      </View>
    </View>
  );
}
