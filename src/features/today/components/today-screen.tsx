import { useCallback, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useAppProfile } from "@/common/app/AppProfileContext";
import { getTodayLocal } from "@/common/utils/date";
import { formatLocaleDate } from "@/common/utils/timezone";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";

import { DayProgress } from "./day-progress";
import { HourDayGrid } from "./hour-day-grid";
import { HourList } from "./hour-list";
import { HourlySwipeModal } from "./hourly-swipe-modal";
import { useSwipeRating } from "../hooks/use-swipe-rating";
import { useTodayHours } from "../hooks/use-today-hours";

export function TodayScreen() {
  const { t, i18n } = useTranslation();
  const profile = useAppProfile();
  const [modalVisible, setModalVisible] = useState(false);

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

  const { rateHour } = useSwipeRating({
    date,
    timezone,
    hours,
    setHours,
    setProgress,
    refresh,
  });

  const handleRateHour = useCallback(
    async (hour: number, worth: boolean) => {
      await rateHour(hour, worth);
    },
    [rateHour],
  );

  const today = getTodayLocal(profile.timezone);
  const formattedDate = formatLocaleDate(today, i18n.language);
  const rateButtonLabel =
    unratedCount > 0
      ? t("today.rateHoursLeft", { count: unratedCount })
      : t("today.rateHours");

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            {t("today.title")}
          </ThemedText>
          <ThemedText type="subtitle" themeColor="textSecondary" style={styles.date}>
            {formattedDate}
          </ThemedText>
        </View>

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

        <HourDayGrid hours={hours} />

        <View style={styles.listContainer}>
          <HourList hours={hours} onRateHour={handleRateHour} />
        </View>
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
    paddingHorizontal: Spacing.four,
    alignItems: "center",
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  header: {
    alignItems: "center",
    gap: Spacing.two,
    paddingTop: Spacing.three,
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
  listContainer: {
    flex: 1,
    width: "100%",
  },
});
