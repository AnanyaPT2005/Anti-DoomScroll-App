import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { colorScheme } from "nativewind";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import type { SFSymbol } from "sf-symbols-typescript";

import { ActionSheet } from "@/components/mindful/ActionSheet";
import { useTabScreenPadding } from "@/components/mindful/layout";
import { SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useCardDepth, useThemeColors } from "@/lib/theme";
import { deleteAllData, exportData, getTheme, importData, setTheme, type ThemeChoice, useLive } from "@/src/data";
import { showOverlay } from "@/src/native";
import { pickTextFile, saveTextFile } from "@/src/native/files";

function Row({ icon, label, detail, destructive, onPress, last }: { icon: SFSymbol; label: string; detail?: string; destructive?: boolean; onPress: () => void; last?: boolean }) {
  const colors = useThemeColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[56px] flex-row items-center gap-item px-inset active:bg-secondary">
      <SymbolView {...symbolProps(icon)} size={22} tintColor={destructive ? colors.destructive : colors.primary} />
      <View className="flex-1 py-item">
        <Text className={destructive ? "text-[17px] text-destructive" : "text-[17px]"}>{label}</Text>
        {detail ? <Text className="text-[13px] leading-[18px] text-muted-foreground">{detail}</Text> : null}
      </View>
      {last ? null : <View className="absolute bottom-0 left-[50px] right-0 h-hairline bg-border" />}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const padding = useTabScreenPadding();
  const depth = useCardDepth();
  const toast = useToast();
  const theme = useLive(getTheme) ?? "system";
  const [confirm, setConfirm] = useState<"delete" | "import" | null>(null);

  const chooseTheme = (next: ThemeChoice) => {
    colorScheme.set(next);
    void setTheme(next);
  };

  const exportJson = async () => {
    try {
      const stamp = new Date().toISOString().slice(0, 10);
      const result = await saveTextFile(`mindful-backup-${stamp}.json`, await exportData());
      if (result === "unavailable") toast.show({ message: "Export needs the latest version of the app" });
      else toast.show({ message: "Backup ready" });
    } catch {
      toast.show({ message: "The backup could not be created. Try again." });
    }
  };

  const importJson = async () => {
    try {
      const picked = await pickTextFile();
      if (picked.result === "unavailable") return toast.show({ message: "Import needs the latest version of the app" });
      if (picked.result !== "done" || picked.text === undefined) return;
      const { items, lists } = await importData(picked.text);
      toast.show({ message: `Imported ${items} items in ${lists} lists` });
    } catch (error) {
      // parseBackup throws plain-language messages; anything else gets a general one.
      const message = error instanceof Error && /backup/i.test(error.message) ? error.message : "That file could not be imported.";
      toast.show({ message });
    }
  };

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[readable, padding]} contentContainerClassName="px-margin">
      <Text accessibilityRole="header" className="text-[34px] font-bold leading-[41px] tracking-tight">
        Settings
      </Text>

      <Text accessibilityRole="header" className="mt-margin text-[15px] font-semibold text-muted-foreground">
        Theme
      </Text>
      <View className="mt-stack">
        <SegmentedControl<ThemeChoice>
          options={[
            { label: "System", value: "system" },
            { label: "Light", value: "light" },
            { label: "Dark", value: "dark" },
          ]}
          value={theme}
          onChange={chooseTheme}
        />
      </View>

      <Text accessibilityRole="header" className="mt-group text-[15px] font-semibold text-muted-foreground">
        Library
      </Text>
      <View className="mt-stack overflow-hidden rounded-card bg-card" style={depth}>
        <Row icon="list.bullet" label="Lists" detail="Create, rename, recolor and delete lists" onPress={() => router.push("/lists")} last />
      </View>

      <Text accessibilityRole="header" className="mt-group text-[15px] font-semibold text-muted-foreground">
        Your data
      </Text>
      <View className="mt-stack overflow-hidden rounded-card bg-card" style={depth}>
        <Row icon="square.and.arrow.up" label="Export data as JSON" detail="A backup file of your items, lists, timers and stats" onPress={() => void exportJson()} />
        <Row icon="square.and.arrow.down" label="Import JSON" detail="Replaces what is on this phone with a backup" onPress={() => setConfirm("import")} />
        <Row icon="trash" label="Delete all data" destructive onPress={() => setConfirm("delete")} last />
      </View>
      <Text className="mt-stack px-inset text-[13px] leading-[18px] text-muted-foreground">
        Everything stays on this phone. Mindful has no account and never goes online.
      </Text>

      <Text accessibilityRole="header" className="mt-group text-[15px] font-semibold text-muted-foreground">
        Testing
      </Text>
      <View className="mt-stack overflow-hidden rounded-card bg-card" style={depth}>
        <Row icon="eye" label="Preview overlay" detail="See what appears when a daily limit is reached" onPress={() => showOverlay({ preview: true })} last />
      </View>

      <ActionSheet
        open={confirm === "delete"}
        onClose={() => setConfirm(null)}
        title="Delete all data?"
        message="Every saved item, custom list, tracked app and statistic is removed from this phone. This cannot be undone."
        actions={[
          {
            label: "Delete everything",
            icon: "trash",
            destructive: true,
            onPress: () => {
              void deleteAllData().then(() => toast.show({ message: "All data deleted" }));
            },
          },
        ]}
      />
      <ActionSheet
        open={confirm === "import"}
        onClose={() => setConfirm(null)}
        title="Import a backup?"
        message="What is on this phone now is replaced by the backup. Export first if you want to keep it."
        actions={[{ label: "Choose a backup file", icon: "square.and.arrow.down", onPress: () => void importJson() }]}
      />
    </ScrollView>
  );
}
