import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space } from "@/lib/theme";
import { createList, deleteList, getLists, LIST_COLORS, updateList, useLive } from "@/src/data";

export default function ListFormScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const editingId = params.id ? Number(params.id) : null;
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const lists = useLive(getLists) ?? [];
  const editing = lists.find((l) => l.id === editingId);
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>(LIST_COLORS[0]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingId !== null) navigation.setOptions({ title: "Edit list" });
  }, [editingId, navigation]);

  useEffect(() => {
    if (!editing || loaded) return;
    setName(editing.name);
    setColor(editing.color);
    setLoaded(true);
  }, [editing, loaded]);

  const save = async () => {
    const clean = name.trim();
    if (!clean) return setError("Give the list a name.");
    if (lists.some((l) => l.id !== editingId && l.name.toLowerCase() === clean.toLowerCase())) return setError("You already have a list with that name.");
    if (editingId === null) await createList(clean, color);
    else await updateList(editingId, { name: clean, color });
    router.back();
  };

  const remove = async () => {
    if (editingId === null || !editing) return;
    const fallback = lists.find((l) => l.isDefault);
    if (await deleteList(editingId)) {
      toast.show({ message: fallback ? `List deleted. Its items moved to ${fallback.name}.` : "List deleted" });
      router.back();
    }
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
        <Text className="text-[15px] font-semibold">Name</Text>
        <Input
          value={name}
          onChangeText={(text) => {
            setName(text);
            setError(null);
          }}
          placeholder="Such as Recipes or Travel"
          accessibilityLabel="List name"
          autoFocus={editingId === null}
          maxLength={40}
        />
      </View>
      <View className="gap-stack">
        <Text className="text-[15px] font-semibold">Color</Text>
        <View className="flex-row flex-wrap gap-stack">
          {LIST_COLORS.map((swatch) => {
            const selected = swatch.toLowerCase() === color.toLowerCase();
            return (
              <Pressable
                key={swatch}
                accessibilityRole="button"
                accessibilityLabel={`Color ${swatch}`}
                accessibilityState={{ selected }}
                onPress={() => setColor(swatch)}
                className="h-[48px] w-[48px] items-center justify-center rounded-full active:opacity-80"
                style={{ backgroundColor: swatch }}
              >
                {selected ? <SymbolView {...symbolProps("checkmark")} size={22} tintColor="white" /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>
      {error ? (
        <Text accessibilityRole="alert" className="text-[15px] text-destructive">
          {error}
        </Text>
      ) : null}
      <Button className="min-h-[52px]" onPress={() => void save()}>
        {editingId === null ? "Create list" : "Save changes"}
      </Button>
      {editing && !editing.isDefault ? (
        <Button variant="ghost" className="min-h-[52px]" onPress={() => void remove()}>
          Delete list
        </Button>
      ) : null}
      {editing?.isDefault ? <Text className="text-center text-[13px] text-muted-foreground">Default lists can be renamed and recolored, but not deleted.</Text> : null}
    </ScrollView>
  );
}
