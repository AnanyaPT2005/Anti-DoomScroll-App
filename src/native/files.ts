import { requireOptionalNativeModule } from "expo";
import { File, Paths } from "expo-file-system";

export type FileResult = "done" | "cancelled" | "unavailable";

/** Writes the text to a file and opens Android's share sheet, so it can be saved to Files or Drive. */
export async function saveTextFile(name: string, text: string): Promise<FileResult> {
  if (!requireOptionalNativeModule("ExpoSharing")) return "unavailable";
  const Sharing = require("expo-sharing") as typeof import("expo-sharing");
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: "application/json", dialogTitle: "Save your Mindful data" });
  return "done";
}

/** Lets the person choose a JSON file and returns its text. */
export async function pickTextFile(): Promise<{ result: FileResult; text?: string }> {
  if (!requireOptionalNativeModule("ExpoDocumentPicker")) return { result: "unavailable" };
  const Picker = require("expo-document-picker") as typeof import("expo-document-picker");
  const picked = await Picker.getDocumentAsync({ type: ["application/json", "text/plain", "*/*"], copyToCacheDirectory: true });
  if (picked.canceled || !picked.assets?.[0]) return { result: "cancelled" };
  const text = await new File(picked.assets[0].uri).text();
  return { result: "done", text };
}
