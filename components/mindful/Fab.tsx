import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

import { useFabBottom } from "./layout";

/** The quick-add button on Home and Library. */
export function AddFab() {
  const colors = useThemeColors();
  const bottom = useFabBottom();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add item"
      onPress={() => router.push("/item-form")}
      className="absolute right-margin h-[56px] w-[56px] items-center justify-center rounded-[18px] bg-primary active:opacity-80"
      style={{ bottom, boxShadow: "0 8px 20px rgba(83,74,183,0.35)" }}
    >
      <SymbolView {...symbolProps("plus")} size={28} tintColor={colors.primaryForeground} />
    </Pressable>
  );
}
