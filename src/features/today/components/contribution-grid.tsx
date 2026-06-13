import { useEffect, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { formatLocaleDate } from "@/common/utils/timezone";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { getHeatmapColor } from "../mappers/get-heatmap-color";
import type { ContributionWeekRow } from "../types/contribution-grid";

const CELL_SIZE = 14;
const CELL_GAP = Spacing.one;

type ContributionGridProps = {
  rows: ContributionWeekRow[];
  onDayPress?: (date: string) => void;
};

export function ContributionGrid({ rows, onDayPress }: ContributionGridProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const scrollRef = useRef<ScrollView>(null);

  const cellStyle = {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: Spacing.half,
  };

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: false });
  }, [rows]);

  const getAccessibilityLabel = (worthCount: number, date: string, isToday: boolean) => {
    const dateLabel = formatLocaleDate(date, i18n.language);
    const worthLabel =
      worthCount === 0
        ? t("today.heatmap.unrated")
        : t("today.heatmap.worthHours", { count: worthCount });

    if (isToday) {
      return `${dateLabel}, ${worthLabel}, ${t("today.heatmap.today")}`;
    }

    return `${dateLabel}, ${worthLabel}`;
  };

  return (
    <View style={styles.container}>
      <ThemedText type="default" themeColor="textSecondary" style={styles.title}>
        {t("today.heatmap.title")}
      </ThemedText>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.grid, { gap: CELL_GAP }]}>
          {rows.map((weekdayRow, rowIndex) => (
            <View
              key={`weekday-${rowIndex}`}
              style={[styles.weekdayRow, { gap: CELL_GAP }]}
            >
              {weekdayRow.map((cell, colIndex) => {
                if (!cell.date) {
                  return (
                    <View
                      key={`pad-${rowIndex}-${colIndex}`}
                      style={cellStyle}
                      accessible={false}
                    />
                  );
                }

                const backgroundColor = getHeatmapColor(
                  cell.worthCount,
                  theme.ratingUnrated,
                  theme.ratingWorth,
                );

                return (
                  <Pressable
                    key={cell.date}
                    accessibilityLabel={getAccessibilityLabel(
                      cell.worthCount,
                      cell.date,
                      cell.isToday,
                    )}
                    accessibilityRole="button"
                    hitSlop={6}
                    onPress={() => onDayPress?.(cell.date!)}
                    style={[
                      cellStyle,
                      { backgroundColor },
                      cell.isToday && {
                        borderWidth: 2,
                        borderColor: theme.text,
                      },
                    ]}
                  />
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: Spacing.two,
  },
  title: {
    fontSize: 13,
    lineHeight: 18,
  },
  scrollContent: {
    flexGrow: 1,
  },
  grid: {
    flexDirection: "column",
  },
  weekdayRow: {
    flexDirection: "row",
  },
});
