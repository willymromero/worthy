import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { formatHourRange } from "@/common/utils/timezone";
import { BlockChipRow } from "@/features/schedule/components/block-chip";
import { Radius, Spacing, Fonts } from "@/constants/theme";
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

function ModalProgressBar({ progress }: { progress: number }) {
  const theme = useTheme();
  const clamped = Math.min(Math.max(progress, 0), 1);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clamped * 100),
      }}
      style={[styles.progressTrack, { backgroundColor: theme.backgroundElement }]}
    >
      <View
        style={[
          styles.progressFill,
          {
            backgroundColor: theme.accentPrimary,
            width: `${clamped * 100}%`,
          },
        ]}
      />
    </View>
  );
}

export function HourlySwipeModal({
  visible,
  hours,
  onClose,
  onRateHour,
}: HourlySwipeModalProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { height: windowHeight } = useWindowDimensions();
  const { current, isComplete, total, remaining } = useHourlySwipeQueue(hours);
  const currentPosition = total - remaining + 1;
  const progress = total === 0 ? 1 : (currentPosition - 1) / total;
  const cardHeight = Math.min(Math.max(windowHeight * 0.52, 320), 460);

  return (
    <Modal animationType="slide" visible={visible} onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.container}>
        <ThemedView style={styles.container}>
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.toolbar}>
              <Pressable
                accessibilityLabel={t("today.modal.close")}
                accessibilityRole="button"
                hitSlop={Spacing.two}
                onPress={onClose}
                style={styles.closeButton}
              >
                <ThemedText type="default">✕</ThemedText>
              </Pressable>

              <ThemedText style={styles.toolbarTitle}>
                {t("today.rateHours")}
              </ThemedText>

              <ThemedText
                accessibilityLabel={
                  isComplete
                    ? t("today.modal.allRated")
                    : t("today.modal.progress", {
                        current: currentPosition,
                        total,
                      })
                }
                type="small"
                themeColor="textSecondary"
                style={styles.toolbarProgress}
              >
                {isComplete
                  ? "—"
                  : t("today.modal.progress", {
                      current: currentPosition,
                      total,
                    })}
              </ThemedText>
            </View>

            {!isComplete && total > 0 ? (
              <ModalProgressBar progress={progress} />
            ) : null}

            <View style={styles.body}>
              {isComplete ? (
                <View style={styles.completion}>
                  <ThemedText type="title" style={styles.completionTitle}>
                    {t("today.modal.allRated")}
                  </ThemedText>
                  <ThemedText
                    type="default"
                    themeColor="textSecondary"
                    style={styles.completionText}
                  >
                    {t("today.rateStatus.allDone")}
                  </ThemedText>
                  <Pressable
                    accessibilityLabel={t("today.modal.done")}
                    accessibilityRole="button"
                    onPress={onClose}
                    style={[styles.doneButton, { backgroundColor: theme.accentPrimary }]}
                  >
                    <ThemedText style={{ color: theme.accentOnPrimary, fontFamily: Fonts.sansSemiBold }}>
                      {t("today.modal.done")}
                    </ThemedText>
                  </Pressable>
                </View>
              ) : current ? (
                <>
                  <View style={styles.context}>
                    <View style={styles.contextHeader}>
                      <ThemedText style={styles.hourRange}>
                        {formatHourRange(current.hour, i18n.language)}
                      </ThemedText>
                      {current.isCurrentHour ? (
                        <View
                          style={[
                            styles.nowPill,
                            { backgroundColor: theme.accentPrimary },
                          ]}
                        >
                          <ThemedText type="smallBold" style={{ color: theme.accentOnPrimary }}>
                            {t("today.now")}
                          </ThemedText>
                        </View>
                      ) : null}
                    </View>

                    {current.blocks.length > 0 ? (
                      <BlockChipRow
                        align="center"
                        blocks={current.blocks}
                        direction="row"
                        variant="solid"
                      />
                    ) : null}
                  </View>

                  <View style={[styles.cardStage, { height: cardHeight }]}>
                    <HourSwipeCard
                      key={current.hour}
                      hour={current.hour}
                      state={current.state}
                      blocks={current.blocks}
                      onRate={(worth) => {
                        void onRateHour(current.hour, worth);
                      }}
                      variant="hero"
                    />
                  </View>

                  <View style={styles.hints}>
                    <View
                      style={[
                        styles.hint,
                        {
                          borderColor: theme.ratingNotWorth,
                          backgroundColor: theme.backgroundElement,
                        },
                      ]}
                    >
                      <ThemedText
                        type="smallBold"
                        style={{ color: theme.ratingNotWorth }}
                      >
                        ← {t("today.modal.swipeLeft")}
                      </ThemedText>
                    </View>
                    <View
                      style={[
                        styles.hint,
                        {
                          borderColor: theme.ratingWorth,
                          backgroundColor: theme.backgroundElement,
                        },
                      ]}
                    >
                      <ThemedText type="smallBold" style={{ color: theme.ratingWorth }}>
                        {t("today.modal.swipeRight")} →
                      </ThemedText>
                    </View>
                  </View>
                </>
              ) : null}
            </View>
          </SafeAreaView>
        </ThemedView>
      </GestureHandlerRootView>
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
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: Spacing.two,
    paddingBottom: Spacing.three,
  },
  closeButton: {
    width: 40,
    alignItems: "flex-start",
    paddingVertical: Spacing.one,
  },
  toolbarTitle: {
    flex: 1,
    textAlign: "center",
    fontFamily: Fonts.sansSemiBold,
    fontSize: 16,
    lineHeight: 24,
  },
  toolbarProgress: {
    width: 72,
    textAlign: "right",
  },
  progressTrack: {
    height: 4,
    borderRadius: Radius.pill,
    overflow: "hidden",
    marginBottom: Spacing.four,
  },
  progressFill: {
    height: "100%",
    borderRadius: Radius.pill,
  },
  body: {
    flex: 1,
    gap: Spacing.four,
  },
  context: {
    alignItems: "center",
    gap: Spacing.three,
    paddingHorizontal: Spacing.two,
  },
  contextHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  hourRange: {
    fontSize: 28,
    lineHeight: 34,
    fontFamily: Fonts.sansBold,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  nowPill: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  cardStage: {
    flexGrow: 1,
    justifyContent: "center",
  },
  hints: {
    flexDirection: "row",
    gap: Spacing.three,
    paddingBottom: Spacing.two,
  },
  hint: {
    flex: 1,
    alignItems: "center",
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  completion: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
  },
  completionTitle: {
    textAlign: "center",
  },
  completionText: {
    textAlign: "center",
  },
  doneButton: {
    marginTop: Spacing.two,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.six,
    borderRadius: Radius.pill,
  },
});
