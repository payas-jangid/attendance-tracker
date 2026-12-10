import { Platform } from "react-native";

export const DarkPalette = {
  bg: "#090B0F",
  bgSubtle: "#0E1117",
  surface: "#12161F",
  surfaceElevated: "#191E2A",
  surfacePressed: "#202636",
  border: "#232938",
  borderStrong: "#31394D",
  textPrimary: "#F4F4F6",
  textSecondary: "#A1A1AA",
  textMuted: "#71717A",
  accent: "#E4E4E7",
  accentSolid: "#FAFAFA",
  accentSolidText: "#090B0F",
  accentSoft: "rgba(255, 255, 255, 0.08)",
  accentBorder: "rgba(255, 255, 255, 0.22)",
  present: "#22C55E",
  presentBright: "#4ADE80",
  presentBg: "rgba(34, 197, 94, 0.12)",
  presentBoxBg: "rgba(34, 197, 94, 0.24)",
  presentBorder: "rgba(34, 197, 94, 0.42)",
  absent: "#EF4444",
  absentBright: "#F87171",
  absentBg: "rgba(239, 68, 68, 0.12)",
  absentBoxBg: "rgba(239, 68, 68, 0.24)",
  absentBorder: "rgba(239, 68, 68, 0.42)",
  event: "#F59E0B",
  eventBright: "#FBBF24",
  eventBg: "rgba(245, 158, 11, 0.12)",
  eventBorder: "rgba(245, 158, 11, 0.36)",
  tabBarBg: "rgba(18, 22, 31, 0.96)",
  tabBarBorder: "rgba(255, 255, 255, 0.09)",
} as const;

export const Colors = {
  light: {
    text: "#11181C",
    background: "#F8FAFC",
    tint: "#18181B",
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: "#18181B",
  },
  dark: {
    text: DarkPalette.textPrimary,
    background: DarkPalette.bg,
    tint: DarkPalette.accent,
    icon: DarkPalette.textSecondary,
    tabIconDefault: DarkPalette.textMuted,
    tabIconSelected: DarkPalette.textPrimary,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "sans-regular",
    serif: "ui-serif",
    rounded: "display-semibold",
    mono: "mono-regular",
  },
  default: {
    sans: "sans-regular",
    serif: "serif",
    rounded: "display-semibold",
    mono: "mono-regular",
  },
  web: {
    sans: "'Plus Jakarta Sans', system-ui, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'Space Grotesk', system-ui, sans-serif",
    mono: "'JetBrains Mono', monospace",
  },
});
