import { SymbolView } from "expo-symbols";
import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { SFSymbol } from "sf-symbols-typescript";

import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { scrim, space, useThemeColors } from "@/lib/theme";

export interface SheetAction {
  label: string;
  icon?: SFSymbol;
  destructive?: boolean;
  onPress: () => void;
}

interface ActionSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  actions: SheetAction[];
}

/** A short menu that rises from the bottom: an item's actions, or a confirmation before something that cannot be undone. */
export function ActionSheet({ open, onClose, title, message, actions }: ActionSheetProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessibilityLabel="Close" onPress={onClose} style={{ flex: 1, backgroundColor: scrim }} />
      <View
        className="rounded-t-hero bg-card px-margin pt-margin"
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingBottom: insets.bottom + space.inset }}
      >
        {title ? (
          <Text accessibilityRole="header" className="text-[17px] font-semibold">
            {title}
          </Text>
        ) : null}
        {message ? <Text className="mt-inline text-[15px] leading-[21px] text-muted-foreground">{message}</Text> : null}
        <View className={title || message ? "mt-item" : undefined}>
          {actions.map((action) => (
            <Pressable
              key={action.label}
              accessibilityRole="button"
              onPress={() => {
                onClose();
                action.onPress();
              }}
              className="min-h-[52px] flex-row items-center gap-item rounded-control px-stack active:bg-secondary"
            >
              {action.icon ? (
                <SymbolView {...symbolProps(action.icon)} size={22} tintColor={action.destructive ? colors.destructive : colors.foreground} />
              ) : null}
              <Text className={action.destructive ? "flex-1 text-[17px] text-destructive" : "flex-1 text-[17px]"}>{action.label}</Text>
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            className="mt-stack min-h-[52px] items-center justify-center rounded-control bg-secondary active:opacity-80"
          >
            <Text className="text-[17px] font-semibold">Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
