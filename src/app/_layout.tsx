import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useTranslation } from "react-i18next";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import AppTabs from "@/components/app-tabs";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { AppProfileProvider } from "@/common/app/AppProfileContext";
import { useAppDbReady } from "@/common/db/use-app-db-ready";
import { I18nProvider } from "@/common/i18n/I18nProvider";
import { setAppLocale } from "@/common/i18n";

function LoadingScreen({ message }: { message: string }) {
  return (
    <ThemedView>
      <ThemedText>{message}</ThemedText>
    </ThemedView>
  );
}

function AppContent() {
  const colorScheme = useColorScheme();
  const dbState = useAppDbReady();
  const { t } = useTranslation();

  useEffect(() => {
    if (dbState.status === "ready") {
      void setAppLocale(dbState.profile.locale);
    }
  }, [dbState]);

  if (dbState.status === "migrationError") {
    return (
      <LoadingScreen
        message={t("errors.database", { message: dbState.error.message })}
      />
    );
  }

  if (dbState.status === "migrating") {
    return <LoadingScreen message={t("errors.migrating")} />;
  }

  if (dbState.status === "seeding") {
    return <LoadingScreen message={t("errors.seeding")} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <AppProfileProvider profile={dbState.profile}>
          <AnimatedSplashOverlay />
          <AppTabs />
        </AppProfileProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

export default function TabLayout() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}
