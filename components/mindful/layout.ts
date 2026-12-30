import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { space } from "@/lib/theme";

/** Top and bottom padding for a tab screen's scroll content. iOS insets tab screens itself. */
export function useTabScreenPadding(extraBottom = 0) {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") return { paddingTop: space.stack, paddingBottom: space.group + extraBottom };
  return {
    paddingTop: insets.top + space.inset,
    paddingBottom: (Platform.OS === "web" ? clearance : 0) + space.group + extraBottom,
  };
}

/** Distance from the bottom of a tab screen to a floating button, clear of the tab bar. */
export function useFabBottom() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "web") return clearance;
  if (Platform.OS === "ios") return insets.bottom + 72;
  return space.inset;
}

/** Height a floating button takes at the end of a list, so the last row is never under it. */
export const FAB_ROOM = 72;
