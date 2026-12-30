import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/mindful/Chip";
import { DateField, Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";
import { createItem, getItem, getLists, updateItem, useLive } from "@/src/data";
import { domainOf, normalizeUrl } from "@/src/lib/url";

function tomorrowMorning() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d;
}

/** Add or edit an item. Opened with `id` to edit, or with `title` and `url` when a link was shared into Mindful. */
export default function ItemFormScreen() {
  const params = useLocalSearchParams<{ id?: string; title?: string; url?: string }>();
  const editingId = params.id ? Number(params.id) : null;
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const lists = useLive(getLists);

  const [title, setTitle] = useState(params.title ?? "");
  const [url, setUrl] = useState(params.url ?? "");
  const [note, setNote] = useState("");
  const [listId, setListId] = useState<number | null>(null);
  const [remind, setRemind] = useState(false);
  const [reminderAt, setReminderAt] = useState(tomorrowMorning);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingId === null) return;
    navigation.setOptions({ title: "Edit item" });
    void getItem(editingId).then((item) => {
      if (!item) return;
      setTitle(item.title);
      setUrl(item.url ?? "");
      setNote(item.note);
      setListId(item.listId);
      setRemind(item.reminderAt !== null);
      if (item.reminderAt !== null) setReminderAt(new Date(item.reminderAt));
    });
  }, [editingId, navigation]);

  const chosenList = listId ?? lists?.[0]?.id ?? null;
  const typedUrl = url.trim();
  const domain = domainOf(typedUrl);

  const save = async () => {
    if (chosenList === null) return;
    if (typedUrl && !normalizeUrl(typedUrl)) {
      setError("That link can't be saved. Links must start with http:// or https://.");
      return;
    }
    if (!title.trim() && !domain) {
      setError("Add a title or a link.");
      return;
    }
    const input = { title, url: typedUrl || null, note, listId: chosenList, reminderAt: remind ? reminderAt.getTime() : null };
    if (editingId === null) await createItem(input);
    else await updateItem(editingId, input);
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
        <Text className="text-[15px] font-semibold">Title</Text>
        <Input
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            setError(null);
          }}
          placeholder={domain ?? "What is it?"}
          accessibilityLabel="Title"
          autoFocus={editingId === null && !params.url}
          returnKeyType="next"
        />
        {!title.trim() && domain ? <Text className="text-[13px] text-muted-foreground">Left empty, the title will be “{domain}”.</Text> : null}
      </View>

      <View className="gap-stack">
        <Text className="text-[15px] font-semibold">Link (optional)</Text>
        <Input
          value={url}
          onChangeText={(text) => {
            setUrl(text);
            setError(null);
          }}
          placeholder="https://"
          accessibilityLabel="Link"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          textContentType="URL"
        />
      </View>

      <View className="gap-stack">
        <Text className="text-[15px] font-semibold">Note</Text>
        <Input
          value={note}
          onChangeText={setNote}
          placeholder="Why did you save this?"
          accessibilityLabel="Note"
          multiline
          textAlignVertical="top"
          className="min-h-[96px]"
        />
      </View>

      <View className="gap-stack">
        <Text className="text-[15px] font-semibold">List</Text>
        <View className="flex-row flex-wrap gap-stack">
          {(lists ?? []).map((list) => (
            <Chip key={list.id} label={list.name} dot={list.color} selected={chosenList === list.id} onPress={() => setListId(list.id)} />
          ))}
        </View>
      </View>

      <View className="rounded-card bg-card px-inset py-stack">
        <Toggle label="Remind me" value={remind} onChange={setRemind} />
        {remind ? (
          <View className="pb-stack">
            <DateField label="Day" value={reminderAt} onChange={setReminderAt} />
            <DateField label="Time" mode="time" value={reminderAt} onChange={setReminderAt} />
          </View>
        ) : null}
      </View>

      {error ? (
        <Text accessibilityRole="alert" className="text-[15px] text-destructive">
          {error}
        </Text>
      ) : null}

      <Button className="min-h-[52px]" onPress={() => void save()}>
        {editingId === null ? "Save item" : "Save changes"}
      </Button>
    </ScrollView>
  );
}
