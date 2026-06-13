import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { useColorScheme } from "react-native";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import AppTabs from "@/components/app-tabs";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAppDbReady } from "@/common/db/use-app-db-ready";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const dbState = useAppDbReady();

  if (dbState.status === "migrationError") {
    return (
      <ThemedView>
        <ThemedText>Database error: {dbState.error.message}</ThemedText>
      </ThemedView>
    );
  }

  if (dbState.status === "migrating") {
    return (
      <ThemedView>
        <ThemedText>Migration is in progress...</ThemedText>
      </ThemedView>
    );
  }

  if (dbState.status === "seeding") {
    return (
      <ThemedView>
        <ThemedText>Setting up profile...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <AppTabs />
    </ThemeProvider>
  );
}
