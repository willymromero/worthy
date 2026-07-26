import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect, useMemo } from "react";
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
import { resolveColorScheme } from "@/constants/resolve-color-scheme";
import { Colors } from "@/constants/theme";
import { useAppFonts } from "@/hooks/use-app-fonts";
import { useColorScheme } from "@/hooks/use-color-scheme";

function LoadingScreen({ message }: { message: string }) {
  return (
    <ThemedView>
      <ThemedText>{message}</ThemedText>
    </ThemedView>
  );
}

function AppContent() {
  const colorScheme = useColorScheme();
  const resolvedScheme = resolveColorScheme(colorScheme);
  const theme = Colors[resolvedScheme];
  const dbState = useAppDbReady();
  const { loaded: fontsLoaded } = useAppFonts();
  const { t } = useTranslation();

  const navigationTheme = useMemo(
    () =>
      resolvedScheme === "dark"
        ? {
            ...DarkTheme,
            colors: {
              ...DarkTheme.colors,
              background: theme.background,
              card: theme.background,
              text: theme.text,
              border: theme.backgroundSelected,
              primary: theme.text,
            },
          }
        : {
            ...DefaultTheme,
            colors: {
              ...DefaultTheme.colors,
              background: theme.background,
              card: theme.background,
              text: theme.text,
              border: theme.backgroundSelected,
              primary: theme.text,
            },
          },
    [resolvedScheme, theme],
  );

  useEffect(() => {
    if (dbState.status === "ready") {
      void setAppLocale(dbState.profile.locale);
    }
  }, [dbState]);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(theme.background);
  }, [theme.background]);

  if (dbState.status === "migrationError") {
    return (
      <>
        <StatusBar style="auto" />
        <LoadingScreen
          message={t("errors.database", { message: dbState.error.message })}
        />
      </>
    );
  }

  if (dbState.status === "migrating") {
    return (
      <>
        <StatusBar style="auto" />
        <LoadingScreen message={t("errors.migrating")} />
      </>
    );
  }

  if (dbState.status === "seeding") {
    return (
      <>
        <StatusBar style="auto" />
        <LoadingScreen message={t("errors.seeding")} />
      </>
    );
  }

  if (!fontsLoaded) {
    return (
      <>
        <StatusBar style="auto" />
        <LoadingScreen message={t("errors.migrating")} />
      </>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <ThemeProvider value={navigationTheme}>
        <AppProfileProvider initialProfile={dbState.profile}>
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
