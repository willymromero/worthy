/**
 * Temporary demo — remove with Options entry when dayscape review is done.
 */
import { useCallback, useMemo } from "react";
import { FlatList, Modal, Platform, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  BottomTabInset,
  getScrollIndicatorStyle,
  Radius,
  ScreenContentColumn,
  Spacing,
} from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useTheme } from "@/hooks/use-theme";

import { HourSwipeCard } from "@/features/today/components/hour-swipe-card";

type Dayscape24hDemoProps = {
  visible: boolean;
  onClose: () => void;
};

const DEMO_HOURS = Array.from({ length: 24 }, (_, hour) => hour);

export function Dayscape24hDemo({ visible, onClose }: Dayscape24hDemoProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const colorScheme = useColorScheme();
  const scrollIndicatorStyle = getScrollIndicatorStyle(colorScheme);

  const handleRate = useCallback(() => {}, []);

  const listHeader = useMemo(
    () => (
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          {t("options.dayscapeDemoTitle")}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary" style={styles.subtitle}>
          {t("options.dayscapeDemoSubtitle")}
        </ThemedText>
      </View>
    ),
    [t],
  );

  return (
    <Modal animationType="slide" onRequestClose={onClose} visible={visible}>
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
          <View style={styles.toolbar}>
            <Pressable
              accessibilityLabel={t("options.dayscapeDemoClose")}
              accessibilityRole="button"
              onPress={onClose}
              style={({ pressed }) => [
                styles.closeButton,
                { borderColor: theme.borderSubtle, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <ThemedText type="default">{t("options.dayscapeDemoClose")}</ThemedText>
            </Pressable>
          </View>

          <FlatList
            contentContainerStyle={styles.listContent}
            data={DEMO_HOURS}
            keyExtractor={(hour) => String(hour)}
            ListHeaderComponent={listHeader}
            showsVerticalScrollIndicator
            {...(Platform.OS === "ios"
              ? { indicatorStyle: scrollIndicatorStyle }
              : {})}
            renderItem={({ item: hour }) => (
              <View style={ScreenContentColumn}>
                <HourSwipeCard hour={hour} state="unrated" onRate={handleRate} />
              </View>
            )}
          />
        </SafeAreaView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  toolbar: {
    ...ScreenContentColumn,
    paddingTop: Spacing.two,
    paddingBottom: Spacing.two,
    alignItems: "flex-end",
  },
  closeButton: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  listContent: {
    gap: Spacing.two,
    paddingBottom: BottomTabInset + Spacing.five,
  },
  header: {
    ...ScreenContentColumn,
    gap: Spacing.one,
    paddingBottom: Spacing.two,
  },
  title: {
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
  },
});
