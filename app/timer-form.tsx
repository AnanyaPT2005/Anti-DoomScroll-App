import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";
import { createTimer, getTimer, updateTimer } from "@/src/data";

export default function TimerFormScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const editingId = params.id ? Number(params.id) : null;
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [appName, setAppName] = useState("");
  const [packageName, setPackageName] = useState("");
  const [limit, setLimit] = useState("30");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingId === null) return;
    navigation.setOptions({ title: "Edit tracked app" });
    void getTimer(editingId).then((timer) => {
      if (!timer) return;
      setAppName(timer.appName);
      setPackageName(timer.packageName ?? "");
      setLimit(String(timer.dailyLimitMins));
    });
  }, [editingId, navigation]);

  const save = async () => {
    const minutes = Number(limit.trim().replace(",", "."));
    if (!appName.trim()) return setError("Add the app's name.");
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440) return setError("The daily limit is a number of minutes from 1 to 1440.");
    const input = { appName, packageName: packageName || null, dailyLimitMins: minutes };
    if (editingId === null) await createTimer(input);
    else await updateTimer(editingId, input);
    router.back();
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[readable, { paddingBottom: insets.bottom + space.group }]}
      contentContainerClassName="gap-inset px-margin pt-inset"
    >
      <View className="gap-stack">
        <Text className="text-[15px] font-semibold">App name</Text>
        <Input
          value={appName}
          onChangeText={(text) => {
            setAppName(text);
            setError(null);
          }}
          placeholder="Such as Instagram"
          accessibilityLabel="App name"
          autoFocus={editingId === null}
          maxLength={60}
        />
      </View>
      <View className="gap-stack">
        <Text className="text-[15px] font-semibold">Daily limit (minutes)</Text>
        <Input
          value={limit}
          onChangeText={(text) => {
            setLimit(text);
            setError(null);
          }}
          placeholder="30"
          accessibilityLabel="Daily limit in minutes"
          keyboardType="number-pad"
          maxLength={4}
        />
      </View>
      <View className="gap-stack">
        <Text className="text-[15px] font-semibold">Android package (optional)</Text>
        <Input
          value={packageName}
          onChangeText={setPackageName}
          placeholder="com.instagram.android"
          accessibilityLabel="Android package name"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Text className="text-[13px] leading-[18px] text-muted-foreground">Kept for later, when Mindful can read real usage.</Text>
      </View>
      {error ? (
        <Text accessibilityRole="alert" className="text-[15px] text-destructive">
          {error}
        </Text>
      ) : null}
      <Button className="min-h-[52px]" onPress={() => void save()}>
        {editingId === null ? "Start tracking" : "Save changes"}
      </Button>
    </ScrollView>
  );
}
