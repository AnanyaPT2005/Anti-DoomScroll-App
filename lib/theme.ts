import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet, type ViewStyle } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f6f5fa",
    foreground: "#1b1930",
    card: "#ffffff",
    cardForeground: "#1b1930",
    primary: "#534ab7",
    primaryForeground: "#ffffff",
    secondary: "#e9e7f2",
    secondaryForeground: "#1b1930",
    muted: "#e9e7f2",
    mutedForeground: "#615e78",
    destructive: "#c8102e",
    destructiveForeground: "#ffffff",
    border: "#e4e2ee",
    input: "#eceaf4",
  },
  dark: {
    background: "#110f1c",
    foreground: "#f2f0fa",
    card: "#1c1930",
    cardForeground: "#f2f0fa",
    primary: "#a9a2f2",
    primaryForeground: "#17133a",
    secondary: "#2a2640",
    secondaryForeground: "#f2f0fa",
    muted: "#2a2640",
    mutedForeground: "#a6a2be",
    destructive: "#ff6b6b",
    destructiveForeground: "#2a0a0a",
    border: "#332f4a",
    input: "#2a2640",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

/** The overlay is calm and dark in both appearances: it interrupts a feed, often at night. */
export const overlayPalette = {
  ground: "#14112b",
  surface: "#211d40",
  surfaceSelected: "#2d2857",
  ring: "#a9a2f2",
  text: "#f2f0fa",
  muted: "#b7b3d1",
  accent: "#a9a2f2",
  onAccent: "#17133a",
  quiet: "#2a2550",
} as const;

/** The one depth style: a soft, low shadow of the ink in light, a faint ring in dark. */
export function useCardDepth(): ViewStyle {
  return useAppColorScheme() === "dark"
    ? { borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(255,255,255,0.10)" }
    : { boxShadow: "0 6px 18px rgba(27,25,48,0.06), 0 1px 2px rgba(27,25,48,0.05)" };
}

/** The dimmed layer behind a sheet. */
export const scrim = "rgba(10,8,24,0.45)";
