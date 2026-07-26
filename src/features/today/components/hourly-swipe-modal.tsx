import { Modal, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { useHourlySwipeQueue } from "../hooks/use-hourly-swipe-queue";
import type { HourViewModel } from "../types/hour-rating";
import { HourSwipeCard } from "./hour-swipe-card";

type HourlySwipeModalProps = {
  visible: boolean;
  hours: HourViewModel[];
  onClose: () => void;
  onRateHour: (hour: number, worth: boolean) => void;
};

export function HourlySwipeModal({
  visible,
  hours,
  onClose,
  onRateHour,
}: HourlySwipeModalProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { current, isComplete, total, remaining } = useHourlySwipeQueue(hours);
  const currentPosition = total - remaining + 1;

  return (
    <Modal animationType="slide" visible={visible} onRequestClose={onClose}>
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.header}>
            <Pressable
              accessibilityLabel={t("today.modal.close")}
              accessibilityRole="button"
              onPress={onClose}
              style={styles.closeButton}
            >
              <ThemedText type="default">✕ {t("today.modal.close")}</ThemedText>
            </Pressable>
            <ThemedText type="default">{t("today.rateHours")}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {isComplete
                ? t("today.modal.allRated")
                : t("today.modal.progress", {
                    current: currentPosition,
                    total,
                  })}
            </ThemedText>
          </View>

          <View style={styles.body}>
            {isComplete ? (
              <View style={styles.completion}>
                <ThemedText type="subtitle" style={styles.completionText}>
                  {t("today.modal.allRated")}
                </ThemedText>
                <Pressable
                  accessibilityLabel={t("today.modal.done")}
                  accessibilityRole="button"
                  onPress={onClose}
                  style={[styles.doneButton, { backgroundColor: theme.accentPrimary }]}
                >
                  <ThemedText type="default" style={{ color: theme.accentOnPrimary }}>
                    {t("today.modal.done")}
                  </ThemedText>
                </Pressable>
              </View>
            ) : current ? (
              <HourSwipeCard
                hour={current.hour}
                state={current.state}
                isCurrentHour={current.isCurrentHour}
                blocks={current.blocks}
                compact
                onRate={(worth) => {
                  void onRateHour(current.hour, worth);
                }}
              />
            ) : null}
          </View>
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
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  header: {
    alignItems: "center",
    gap: Spacing.two,
    paddingTop: Spacing.three,
  },
  closeButton: {
    alignSelf: "flex-start",
    paddingVertical: Spacing.two,
  },
  body: {
    flex: 1,
    justifyContent: "center",
  },
  completion: {
    alignItems: "center",
    gap: Spacing.four,
  },
  completionText: {
    textAlign: "center",
  },
  doneButton: {
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.five,
    borderRadius: Radius.pill,
  },
});
