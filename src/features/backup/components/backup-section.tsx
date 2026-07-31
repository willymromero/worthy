import { Pressable, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Radius, Shadows, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { useBackupActions } from "../hooks/use-backup-actions";

export function BackupSection() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { exportBackupFile, importBackupFile, isExporting, isImporting } = useBackupActions();

  return (
    <ThemedView type="backgroundElement" style={[styles.section, Shadows.card]}>
      <ThemedText type="smallBold">{t("options.backup.sectionTitle")}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {t("options.backup.sectionDescription")}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {t("options.backup.schemaVersionLabel")}
      </ThemedText>

      <View style={styles.actions}>
        <Pressable
          accessibilityLabel={t("options.backup.export")}
          accessibilityRole="button"
          disabled={isExporting || isImporting}
          onPress={() => {
            void exportBackupFile();
          }}
          style={({ pressed }) => [
            styles.button,
            {
              backgroundColor: theme.accentPrimary,
              opacity: pressed || isExporting || isImporting ? 0.75 : 1,
            },
          ]}
        >
          <ThemedText type="default" style={{ color: theme.accentOnPrimary }}>
            {isExporting ? t("options.backup.exporting") : t("options.backup.export")}
          </ThemedText>
        </Pressable>

        <Pressable
          accessibilityLabel={t("options.backup.import")}
          accessibilityRole="button"
          disabled={isExporting || isImporting}
          onPress={() => {
            void importBackupFile();
          }}
          style={({ pressed }) => [
            styles.button,
            styles.secondaryButton,
            {
              backgroundColor: theme.backgroundSelected,
              opacity: pressed || isExporting || isImporting ? 0.75 : 1,
            },
          ]}
        >
          <ThemedText type="default">{isImporting ? t("options.backup.importing") : t("options.backup.import")}</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  section: {
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  actions: {
    gap: Spacing.two,
  },
  button: {
    borderRadius: Radius.pill,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    alignItems: "center",
  },
  secondaryButton: {
    borderWidth: 0,
  },
});
