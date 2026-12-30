import type { AndroidSymbol, SFSymbol } from "expo-symbols";

/** The purple accent; the selected tab wears it. */
export const accent = "#534AB7";
/** A light tint of the accent for Android's selected-tab pill. */
export const accentTint = "#E4E1F7";

export interface AppTab {
  name: string;
  title: string;
  sf: { default: SFSymbol; selected: SFSymbol };
  md: AndroidSymbol;
  web: AndroidSymbol;
}

export const tabs: AppTab[] = [
  { name: "index", title: "Home", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "library", title: "Library", sf: { default: "bookmark", selected: "bookmark.fill" }, md: "bookmark", web: "bookmark" },
  { name: "timers", title: "Timers", sf: { default: "timer", selected: "timer" }, md: "timer", web: "timer" },
  { name: "stats", title: "Stats", sf: { default: "chart.bar", selected: "chart.bar.fill" }, md: "bar_chart", web: "bar_chart" },
  { name: "settings", title: "Settings", sf: { default: "gearshape", selected: "gearshape.fill" }, md: "settings", web: "settings" },
];
