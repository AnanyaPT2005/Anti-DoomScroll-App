import { View } from "react-native";

interface ProgressBarProps {
  /** 0 to 1; values past 1 show a full bar. */
  progress: number;
  label: string;
  valueText: string;
}

export function ProgressBar({ progress, label, valueText }: ProgressBarProps) {
  const share = Math.min(1, Math.max(0, progress));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(share * 100), text: valueText }}
      className="h-[8px] overflow-hidden rounded-full bg-secondary"
    >
      <View className="h-[8px] rounded-full bg-primary" style={{ width: `${share * 100}%` }} />
    </View>
  );
}
