import { useCallback, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { formatHourNumber, formatHourRange } from "@/common/utils/timezone";
import { BlockChipRow } from "@/features/schedule/components/block-chip";
import { Fonts, Spacing, Radius, Shadows } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { HourDayscape } from "./hour-dayscape";
import {
  getSwipeTintProgress,
  lerpHexColors,
} from "../mappers/get-swipe-tint-color";
import type { HourBlockChip, HourRatingState } from "../types/hour-rating";

const SWIPE_THRESHOLD = 80;
const RATING_OVERLAY_ALPHA = 0.42;

function ratingToCode(state: HourRatingState): number {
  if (state === "worth") {
    return 1;
  }

  if (state === "notWorth") {
    return -1;
  }

  return 0;
}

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
  const isDragging = useSharedValue(false);
  const restRatingSV = useSharedValue(ratingToCode(state));
  const snapRatingSV = useSharedValue(ratingToCode(state));
  const hasSnapRating = useSharedValue(false);

  const worthColor = theme.ratingWorth;
  const notWorthColor = theme.ratingNotWorth;
  const hourLabel = formatHourNumber(hour);
  const accessibilityRange = formatHourRange(hour, i18n.language);
  const blockSummary = blocks.map((block) => block.label).join(", ");
  const accessibilityLabel = [
    isCurrentHour ? t("today.now") : null,
    accessibilityRange,
    blockSummary || null,
  ]
    .filter(Boolean)
    .join(", ");

  useEffect(() => {
    restRatingSV.value = ratingToCode(state);
  }, [state, restRatingSV]);

  const handleRate = useCallback(
    (worth: boolean) => {
      onRate(worth);
    },
    [onRate],
  );

  const panGesture = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .onUpdate((event) => {
      isDragging.value = true;
      hasSnapRating.value = false;
      translateX.value = event.translationX;
    })
    .onEnd((event) => {
      const committed =
        event.translationX > SWIPE_THRESHOLD
          ? "worth"
          : event.translationX < -SWIPE_THRESHOLD
            ? "notWorth"
            : null;

      if (committed === "worth") {
        snapRatingSV.value = 1;
        hasSnapRating.value = true;
      } else if (committed === "notWorth") {
        snapRatingSV.value = -1;
        hasSnapRating.value = true;
      }
      isDragging.value = false;

      if (committed === "worth") {
        translateX.value = withSpring(0);
        runOnJS(handleRate)(true);
        return;
      }

      if (committed === "notWorth") {
        translateX.value = withSpring(0);
        runOnJS(handleRate)(false);
        return;
      }

      translateX.value = withSpring(0);
    })
    .onFinalize(() => {
      isDragging.value = false;
    });

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const tintOverlayStyle = useAnimatedStyle(() => {
    const activeRestRating = hasSnapRating.value ? snapRatingSV.value : restRatingSV.value;

    if (!isDragging.value) {
      if (activeRestRating === 0) {
        return { opacity: 0 };
      }

      return {
        backgroundColor: activeRestRating === 1 ? worthColor : notWorthColor,
        opacity: RATING_OVERLAY_ALPHA,
      };
    }

    const progress = getSwipeTintProgress(translateX.value, SWIPE_THRESHOLD);
    const dragTarget = translateX.value >= 0 ? 1 : -1;
    const targetColor = dragTarget === 1 ? worthColor : notWorthColor;

    if (activeRestRating === 0) {
      return {
        backgroundColor: targetColor,
        opacity: progress * RATING_OVERLAY_ALPHA,
      };
    }

    const restColor = activeRestRating === 1 ? worthColor : notWorthColor;

    return {
      backgroundColor: lerpHexColors(restColor, targetColor, progress),
      opacity: RATING_OVERLAY_ALPHA,
    };
  });

  const handleAccessibilityAction = useCallback(
    (event: { nativeEvent: { actionName: string } }) => {
      if (event.nativeEvent.actionName === "worth") {
        handleRate(true);
        return;
      }

      if (event.nativeEvent.actionName === "notWorth") {
        handleRate(false);
      }
    },
    [handleRate],
  );

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        accessibilityActions={[
          { name: "worth", label: t("today.worth") },
          { name: "notWorth", label: t("today.notWorth") },
        ]}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="adjustable"
        onAccessibilityAction={handleAccessibilityAction}
        style={[
          styles.card,
          compact && styles.cardFocused,
          Shadows.card,
          {
            borderColor: isCurrentHour ? theme.accentPrimary : theme.borderSubtle,
            borderWidth: isCurrentHour ? 1.5 : 1,
          },
          cardAnimatedStyle,
        ]}
      >
        <HourDayscape hour={hour} idPrefix={`dayscape-${hour}`} />

        <Animated.View pointerEvents="none" style={[styles.tintOverlay, tintOverlayStyle]} />

        {isCurrentHour ? (
          <View style={[styles.nowPill, { backgroundColor: theme.accentPrimary }]}>
            <ThemedText type="smallBold" style={{ color: theme.accentOnPrimary }}>
              {t("today.now")}
            </ThemedText>
          </View>
        ) : null}

        <View style={[styles.content, compact && styles.contentFocused]}>
          <View style={styles.timeBlock}>
            <ThemedText style={[styles.hourNumber, compact ? styles.hourNumberFocused : styles.hourNumberDefault]}>
              {hourLabel}
            </ThemedText>
          </View>

          {blocks.length > 0 ? (
            <View style={styles.blocksColumn}>
              <BlockChipRow blocks={blocks} variant="solid" direction="column" align="end" />
            </View>
          ) : null}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    minHeight: 112,
    overflow: "hidden",
  },
  cardFocused: {
    minHeight: 200,
  },
  tintOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  nowPill: {
    position: "absolute",
    top: Spacing.two,
    right: Spacing.two,
    zIndex: 2,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
  },
  content: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    paddingTop: Spacing.five,
    zIndex: 1,
  },
  contentFocused: {
    gap: Spacing.four,
    paddingHorizontal: Spacing.five,
    paddingBottom: Spacing.four,
  },
  timeBlock: {
    flexShrink: 0,
  },
  hourNumber: {
    fontFamily: Fonts.sansBold,
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
    color: "#FFFFFF",
    textShadowColor: "rgba(26, 26, 46, 0.35)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  hourNumberDefault: {
    fontSize: 48,
    lineHeight: 52,
  },
  hourNumberFocused: {
    fontSize: 64,
    lineHeight: 68,
  },
  blocksColumn: {
    flex: 1,
    minWidth: 0,
    paddingBottom: Spacing.half,
  },
});
