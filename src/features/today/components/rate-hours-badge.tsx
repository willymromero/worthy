import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type RateHoursBadgeProps = {
  unratedCount: number;
  onPress: () => void;
};

const PING_DURATION_MS = 1200;

export function RateHoursBadge({ unratedCount, onPress }: RateHoursBadgeProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const isComplete = unratedCount === 0;
  const pingScale = useSharedValue(1);
  const pingOpacity = useSharedValue(0.6);

  useEffect(() => {
    if (isComplete) {
      pingScale.value = 1;
      pingOpacity.value = 0;
      return;
    }

    pingScale.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 0 }),
        withTiming(2.2, { duration: PING_DURATION_MS, easing: Easing.out(Easing.ease) }),
      ),
      -1,
      false,
    );
    pingOpacity.value = withRepeat(
      withSequence(
        withTiming(0.55, { duration: 0 }),
        withTiming(0, { duration: PING_DURATION_MS, easing: Easing.out(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, [isComplete, pingOpacity, pingScale]);

  const pingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pingScale.value }],
    opacity: pingOpacity.value,
  }));

  const statusLabel = isComplete
    ? t("today.rateStatus.allDone")
    : t("today.rateStatus.pending", { count: unratedCount });

  const accessibilityLabel = isComplete
    ? t("today.rateStatus.accessibilityAllDone")
    : t("today.rateStatus.accessibilityPending", { count: unratedCount });

  const dotColor = isComplete ? theme.ratingWorth : theme.accentPrimary;
  const borderColor = isComplete ? theme.borderSubtle : theme.accentPrimary;

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}
    >
      <View
        style={[
          styles.badge,
          {
            borderColor,
            backgroundColor: theme.backgroundElement,
          },
        ]}
      >
        <View style={styles.dotWrap}>
          {!isComplete ? (
            <Animated.View
              style={[
                styles.pingRing,
                { backgroundColor: theme.accentPrimary },
                pingStyle,
              ]}
            />
          ) : null}
          <View style={[styles.dot, { backgroundColor: dotColor }]} />
        </View>
        <ThemedText type="smallBold">{statusLabel}</ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    alignSelf: "center",
  },
  pressed: {
    opacity: 0.85,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
  },
  dotWrap: {
    width: 10,
    height: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
  },
  pingRing: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
  },
});
