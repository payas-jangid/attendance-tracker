import { Platform } from "react-native";

export const DarkPalette = {
  bg: "#090B10",
  bgSubtle: "#0D111A",
  surface: "#121723",
  surfaceElevated: "#181F30",
  surfacePressed: "#1E263B",
  border: "#222B40",
  borderStrong: "#313D5A",
  textPrimary: "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted: "#64748B",
  accent: "#818CF8",
  accentSolid: "#6366F1",
  accentSoft: "rgba(99, 102, 241, 0.16)",
  accentBorder: "rgba(129, 140, 248, 0.42)",
  present: "#10B981",
  presentBright: "#34D399",
  presentBg: "rgba(16, 185, 129, 0.16)",
  presentBoxBg: "rgba(16, 185, 129, 0.24)",
  presentBorder: "rgba(16, 185, 129, 0.55)",
  absent: "#EF4444",
  absentBright: "#FCA5A5",
  absentBg: "rgba(239, 68, 68, 0.16)",
  absentBoxBg: "rgba(239, 68, 68, 0.24)",
  absentBorder: "rgba(239, 68, 68, 0.55)",
  warning: "#F59E0B",
  warningBg: "rgba(245, 158, 11, 0.15)",
  warningBorder: "rgba(245, 158, 11, 0.45)",
  tabBarBg: "rgba(15, 20, 32, 0.96)",
  tabBarBorder: "rgba(255, 255, 255, 0.08)",
} as const;

export const SUBJECT_COLORS = [
  "#818CF8", // Electric Indigo
  "#22D3EE", // Cyan
  "#34D399", // Emerald
  "#F59E0B", // Amber
  "#F472B6", // Pink
  "#A78BFA", // Violet
  "#38BDF8", // Sky
  "#FB7185", // Rose
] as const;

const tintColorLight = "#6366F1";
const tintColorDark = "#818CF8";

export const Colors = {
  light: {
    text: "#11181C",
    background: "#F8FAFC",
    tint: tintColorLight,
    icon: "#687076",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: DarkPalette.textPrimary,
    background: DarkPalette.bg,
    tint: tintColorDark,
    icon: DarkPalette.textSecondary,
    tabIconDefault: DarkPalette.textMuted,
    tabIconSelected: tintColorDark,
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
