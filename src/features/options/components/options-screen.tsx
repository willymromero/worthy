import { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useResetAppSession } from "@/common/app/AppProfileContext";
import { BackupSection } from "@/features/backup/components/backup-section";
import {
  BottomTabInset,
  Radius,
  ScreenContentColumn,
  Shadows,
  Spacing,
} from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { Dayscape24hDemo } from "./dayscape-24h-demo";

export function OptionsScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const resetSession = useResetAppSession();
  const [isResetting, setIsResetting] = useState(false);
  const [dayscapeDemoVisible, setDayscapeDemoVisible] = useState(false);

  const handleReset = useCallback(async () => {
    setIsResetting(true);

    try {
      await resetSession();
      router.replace("/");
      Alert.alert(t("options.resetSuccessTitle"), t("options.resetSuccessMessage"));
    } catch (error) {
      const message = error instanceof Error ? error.message : t("options.resetError");
      Alert.alert(t("options.resetErrorTitle"), message);
    } finally {
      setIsResetting(false);
    }
  }, [resetSession, router, t]);

  const confirmReset = useCallback(() => {
    Alert.alert(t("options.resetConfirmTitle"), t("options.resetConfirmMessage"), [
      { text: t("options.cancel"), style: "cancel" },
      {
        text: t("options.resetConfirm"),
        style: "destructive",
        onPress: () => {
          void handleReset();
        },
      },
    ]);
  }, [handleReset, t]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator
        >
          <View style={[ScreenContentColumn, styles.content]}>
          <ThemedText type="title" style={styles.title}>
            {t("options.title")}
          </ThemedText>
          <ThemedText type="default" themeColor="textSecondary" style={styles.subtitle}>
            {t("options.subtitle")}
          </ThemedText>

          <BackupSection />

          <ThemedView type="backgroundElement" style={[styles.section, Shadows.card]}>
            <ThemedText type="smallBold">{t("options.debugSection")}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {t("options.resetDescription")}
            </ThemedText>

            <Pressable
              accessibilityLabel={t("options.resetButton")}
              accessibilityRole="button"
              disabled={isResetting}
              onPress={confirmReset}
              style={({ pressed }) => [
                styles.resetButton,
                {
                  backgroundColor: theme.destructive,
                  opacity: pressed || isResetting ? 0.75 : 1,
                },
              ]}
            >
              <ThemedText type="default" style={{ color: theme.accentOnPrimary }}>
                {isResetting ? t("options.resetting") : t("options.resetButton")}
              </ThemedText>
            </Pressable>
          </ThemedView>

          <ThemedView type="backgroundElement" style={[styles.section, Shadows.card]}>
            <ThemedText type="smallBold">{t("options.dayscapeDemoSection")}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {t("options.dayscapeDemoDescription")}
            </ThemedText>

            <Pressable
              accessibilityLabel={t("options.dayscapeDemoOpen")}
              accessibilityRole="button"
              onPress={() => setDayscapeDemoVisible(true)}
              style={({ pressed }) => [
                styles.previewButton,
                {
                  backgroundColor: theme.accentPrimary,
                  opacity: pressed ? 0.75 : 1,
                },
              ]}
            >
              <ThemedText type="default" style={{ color: theme.accentOnPrimary }}>
                {t("options.dayscapeDemoOpen")}
              </ThemedText>
            </Pressable>
          </ThemedView>
          </View>
        </ScrollView>
      </SafeAreaView>

      <Dayscape24hDemo
        onClose={() => setDayscapeDemoVisible(false)}
        visible={dayscapeDemoVisible}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: BottomTabInset + Spacing.three,
    paddingTop: Spacing.three,
  },
  content: {
    gap: Spacing.three,
  },
  title: {
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
  },
  section: {
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  resetButton: {
    borderRadius: Radius.pill,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    alignItems: "center",
  },
  previewButton: {
    borderRadius: Radius.pill,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    alignItems: "center",
  },
});
