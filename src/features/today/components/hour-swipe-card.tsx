import { useCallback } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { formatHourRange } from "@/common/utils/timezone";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import {
  getCommittedTintColor,
  getSwipeTintColor,
} from "../mappers/get-swipe-tint-color";
import type { HourBlockChip, HourRatingState } from "../types/hour-rating";
import { BlockChipRow } from "@/features/schedule/components/block-chip";

const SWIPE_THRESHOLD = 80;

type HourSwipeCardProps = {
  hour: number;
  state: HourRatingState;
  isCurrentHour?: boolean;
  blocks?: HourBlockChip[];
  onRate: (worth: boolean) => void;
  compact?: boolean;
};

export function HourSwipeCard({
  hour,
  state,
  isCurrentHour = false,
  blocks = [],
  onRate,
  compact = false,
}: HourSwipeCardProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const translateX = useSharedValue(0);

  const baseColor = theme.backgroundElement;
  const worthColor = theme.ratingWorth;
  const notWorthColor = theme.ratingNotWorth;
  const restColor = getCommittedTintColor(state, baseColor, worthColor, notWorthColor);

  const handleRate = useCallback(
    (worth: boolean) => {
      onRate(worth);
    },
    [onRate],
  );

  const panGesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .onUpdate((event) => {
      translateX.value = event.translationX;
    })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        translateX.value = withSpring(0);
        runOnJS(handleRate)(true);
        return;
      }

      if (event.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withSpring(0);
        runOnJS(handleRate)(false);
        return;
      }

      translateX.value = withSpring(0);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    backgroundColor: getSwipeTintColor(
      translateX.value,
      SWIPE_THRESHOLD,
      baseColor,
      worthColor,
      notWorthColor,
      restColor,
    ),
  }));

  const borderColor =
    state === "unrated" ? theme.textSecondary : theme.backgroundSelected;

  const statusIcon = state === "worth" ? "✓" : state === "notWorth" ? "✗" : null;

  return (
    <View style={styles.wrapper}>
      <GestureDetector gesture={panGesture}>
        <Animated.View
          style={[
            styles.card,
            compact && styles.cardCompact,
            { borderColor, opacity: state === "unrated" ? 1 : 0.85 },
            animatedStyle,
          ]}
        >
          <View style={styles.headerRow}>
            <ThemedText type="default" style={styles.timeLabel}>
              {formatHourRange(hour, i18n.language)}
            </ThemedText>
            {isCurrentHour ? (
              <ThemedView type="backgroundSelected" style={styles.nowBadge}>
                <ThemedText type="smallBold">{t("today.now")}</ThemedText>
              </ThemedView>
            ) : null}
            {statusIcon ? (
              <ThemedText
                type="subtitle"
                style={[
                  styles.statusIcon,
                  { color: state === "worth" ? theme.ratingWorth : theme.ratingNotWorth },
                ]}
              >
                {statusIcon}
              </ThemedText>
            ) : null}
          </View>

          <BlockChipRow blocks={blocks} />

          {state === "unrated" ? (
            <ThemedText type="small" themeColor="textSecondary" style={styles.swipeHint}>
              ← {t("today.notWorth")} · {t("today.worth")} →
            </ThemedText>
          ) : null}
        </Animated.View>
      </GestureDetector>

      <View style={styles.buttonRow}>
        <Pressable
          accessibilityLabel={t("today.notWorth")}
          accessibilityRole="button"
          onPress={() => handleRate(false)}
          style={({ pressed }) => [
            styles.actionButton,
            { borderColor: theme.ratingNotWorth, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <ThemedText style={{ color: theme.ratingNotWorth }}>✗ {t("today.notWorth")}</ThemedText>
        </Pressable>
        <Pressable
          accessibilityLabel={t("today.worth")}
          accessibilityRole="button"
          onPress={() => handleRate(true)}
          style={({ pressed }) => [
            styles.actionButton,
            { borderColor: theme.ratingWorth, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <ThemedText style={{ color: theme.ratingWorth }}>✓ {t("today.worth")}</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.two,
  },
  card: {
    borderWidth: 2,
    borderRadius: Spacing.two,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  cardCompact: {
    padding: Spacing.four,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    flexWrap: "wrap",
  },
  timeLabel: {
    flex: 1,
  },
  nowBadge: {
    borderRadius: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  statusIcon: {
    fontSize: 24,
    lineHeight: 28,
  },
  swipeHint: {
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    alignItems: "center",
  },
});
