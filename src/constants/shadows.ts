import { Platform, type ViewStyle } from "react-native";

export const Shadows = {
  card: Platform.select<ViewStyle>({
    ios: {
      shadowColor: "#1A1A2E",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
    },
    android: {
      elevation: 3,
    },
    default: {
      boxShadow: "0 2px 12px rgba(26, 26, 46, 0.08)",
    },
  }) ?? {},
  dock: Platform.select<ViewStyle>({
    ios: {
      shadowColor: "#000000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
    },
    android: {
      elevation: 8,
    },
    default: {
      boxShadow: "0 4px 16px rgba(0, 0, 0, 0.2)",
    },
  }) ?? {},
} as const;
