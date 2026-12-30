import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/utils";

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** A list's color, drawn as a small dot before the name. */
  dot?: string;
}

export function Chip({ label, selected, onPress, dot }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn("min-h-[44px] flex-row items-center gap-stack rounded-full px-4 active:opacity-80", selected ? "bg-primary" : "bg-secondary")}
    >
      {dot && !selected ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot }} /> : null}
      <Text className={cn("text-[15px] font-medium", selected ? "text-primary-foreground" : "text-foreground")}>{label}</Text>
    </Pressable>
  );
}
