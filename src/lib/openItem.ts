import { router } from "expo-router";
import { Linking } from "react-native";

import { markItemOpened } from "../data/items";
import type { Item } from "../data/types";
import { MINDFUL_APP, recordItemOpened } from "../data/usageLog";
import { normalizeUrl } from "./url";

/**
 * Opens a saved item and counts it: its link in the browser (http and https only, checked again here), or its page
 * in Mindful when it has no link. `appName` is the tracked app whose overlay offered it.
 */
export async function openItem(item: Item, options: { appName?: string; replace?: boolean } = {}): Promise<void> {
  await markItemOpened(item.id);
  await recordItemOpened(options.appName ?? MINDFUL_APP);
  const url = normalizeUrl(item.url);
  if (url) {
    if (options.replace) router.back();
    await Linking.openURL(url).catch(() => {});
    return;
  }
  const target = { pathname: "/item/[id]" as const, params: { id: String(item.id) } };
  if (options.replace) router.replace(target);
  else router.push(target);
}
