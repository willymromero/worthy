import { useCallback, useMemo, useRef, useState } from "react";
import { FlatList, Platform, Pressable, StyleSheet, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAppProfile } from "@/common/app/AppProfileContext";
import { getTodayLocal } from "@/common/utils/date";
import { formatLocaleDate } from "@/common/utils/timezone";
import {
  BottomTabInset,
  getScrollIndicatorStyle,
  ScreenContentColumn,
  Spacing,
} from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

import { DayProgress } from "./day-progress";
import { ContributionGrid } from "./contribution-grid";
import { HourListRow } from "./hour-list-row";
import { HourlySwipeModal } from "./hourly-swipe-modal";
import { useContributionGrid } from "../hooks/use-contribution-grid";
import { useScrollToFirstUnratedHour } from "../hooks/use-scroll-to-first-unrated-hour";
import { useSwipeRating } from "../hooks/use-swipe-rating";
import { useTodayHours } from "../hooks/use-today-hours";
import type { HourViewModel } from "../types/hour-rating";

export function TodayScreen() {
  const { t, i18n } = useTranslation();
  const colorScheme = useColorScheme();
  const profile = useAppProfile();
  const [modalVisible, setModalVisible] = useState(false);
  const listRef = useRef<FlatList<HourViewModel>>(null);
  const scrollIndicatorStyle = getScrollIndicatorStyle(colorScheme);

  const {
    date,
    timezone,
    hours,
    setHours,
    progress,
    setProgress,
    unratedCount,
    refresh,
  } = useTodayHours();

  const { rows, weekCount, layoutMode, refresh: refreshContribution } = useContributionGrid();

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const { rateHour } = useSwipeRating({
    date,
    timezone,
    hours,
    setHours,
    setProgress,
    refresh,
  });

  const { handleScrollToIndexFailed } = useScrollToFirstUnratedHour(hours, listRef);

  const handleRateHour = useCallback(
    async (hour: number, worth: boolean) => {
      await rateHour(hour, worth);
      await refreshContribution();
    },
    [rateHour, refreshContribution],
  );

  const handleDayPress = useCallback((selectedDate: string) => {
    if (__DEV__) {
      console.log("[heatmap] day selected:", selectedDate);
    }
  }, []);

  const today = getTodayLocal(profile.timezone);
  const formattedDate = formatLocaleDate(today, i18n.language);
  const rateButtonLabel =
    unratedCount > 0
      ? t("today.rateHoursLeft", { count: unratedCount })
      : t("today.rateHours");

  const listHeader = useMemo(
    () => (
      <View style={[ScreenContentColumn, styles.listHeader]}>
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            {t("today.title")}
          </ThemedText>
          <ThemedText type="subtitle" themeColor="textSecondary" style={styles.date}>
            {formattedDate}
          </ThemedText>
        </View>

        <ContributionGrid
          rows={rows}
          layoutMode={layoutMode}
          weekCount={weekCount}
          onDayPress={handleDayPress}
        />

        <DayProgress progress={progress} />

        <Pressable
          accessibilityLabel={rateButtonLabel}
          accessibilityRole="button"
          onPress={() => setModalVisible(true)}
          style={styles.rateButton}
        >
          <ThemedView type="backgroundElement" style={styles.rateButtonInner}>
            <ThemedText type="default">{rateButtonLabel}</ThemedText>
          </ThemedView>
        </Pressable>
      </View>
    ),
    [
      t,
      formattedDate,
      rows,
      layoutMode,
      weekCount,
      handleDayPress,
      progress,
      rateButtonLabel,
    ],
  );

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <FlatList
          ref={listRef}
          data={hours}
          keyExtractor={(item) => String(item.hour)}
          ListHeaderComponent={listHeader}
          contentContainerStyle={styles.listContent}
          fadeScrollbars
          onScrollToIndexFailed={handleScrollToIndexFailed}
          showsVerticalScrollIndicator
          {...(Platform.OS === "ios"
            ? { indicatorStyle: scrollIndicatorStyle }
            : {})}
          renderItem={({ item }) => (
            <View style={ScreenContentColumn}>
              <HourListRow
                hour={item}
                onRate={(worth) => {
                  void handleRateHour(item.hour, worth);
                }}
              />
            </View>
          )}
        />
      </SafeAreaView>

      <HourlySwipeModal
        visible={modalVisible}
        hours={hours}
        onClose={() => setModalVisible(false)}
        onRateHour={handleRateHour}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
  },
  safeArea: {
    flex: 1,
  },
  listContent: {
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.three,
  },
  listHeader: {
    gap: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  header: {
    alignItems: "center",
    gap: Spacing.two,
  },
  title: {
    textAlign: "center",
  },
  date: {
    textAlign: "center",
    fontSize: 20,
    lineHeight: 28,
  },
  rateButton: {
    width: "100%",
  },
  rateButtonInner: {
    borderRadius: Spacing.two,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.four,
    alignItems: "center",
  },
});
