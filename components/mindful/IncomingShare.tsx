import { requireOptionalNativeModule } from "expo";
import { router } from "expo-router";
import { useEffect } from "react";
import { AppState, Platform } from "react-native";

import { parseSharedText } from "@/src/lib/url";

type SharingModule = typeof import("expo-sharing");

// Loaded only when this build of the app contains it; an older build simply has no share-in.
const Sharing: SharingModule | null =
  Platform.OS === "android" && requireOptionalNativeModule("ExpoSharing") ? (require("expo-sharing") as SharingModule) : null;

/**
 * Share-in: a link shared from YouTube, Instagram or Chrome opens the Add Item sheet with the title and link filled in.
 * Only the shared text is read; nothing is fetched from the network.
 */
export function IncomingShare() {
  useEffect(() => {
    if (!Sharing) return;
    const check = () => {
      try {
        const shared = Sharing.getSharedPayloads().find((p) => p.shareType === "text" || p.shareType === "url");
        if (!shared?.value) return;
        Sharing.clearSharedPayloads();
        const { title, url } = parseSharedText(shared.value);
        router.push({ pathname: "/item-form", params: { title, url: url ?? "" } });
      } catch {
        // Nothing was shared, or this build cannot read it.
      }
    };
    check();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => sub.remove();
  }, []);
  return null;
}
