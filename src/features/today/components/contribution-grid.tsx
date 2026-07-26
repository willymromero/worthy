import { useEffect, useMemo, useRef } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import { useAppProfile } from "@/common/app/AppProfileContext";
import { formatLocaleDate } from "@/common/utils/timezone";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { computeContributionCellSize } from "../mappers/compute-contribution-cell-size";
import { getHeatmapColor } from "../mappers/get-heatmap-color";
import type {
  ContributionDayCell,
  ContributionLayoutMode,
  ContributionWeekRow,
} from "../types/contribution-grid";

const CELL_GAP = Spacing.one;
const DAYS_IN_WEEK = 7;

type ContributionGridProps = {
  rows: ContributionWeekRow[];
  layoutMode: ContributionLayoutMode;
  weekCount: number;
  onDayPress?: (date: string) => void;
};

function getWeekdayLabels(weekStartsOn: number): number[] {
  return Array.from({ length: DAYS_IN_WEEK }, (_, index) => (weekStartsOn + index) % DAYS_IN_WEEK);
}

function getColumnCount(layoutMode: ContributionLayoutMode, weekCount: number): number {
  return layoutMode === "weekStrip" ? DAYS_IN_WEEK : weekCount;
}

function ContributionCell({
  cell,
  cellSize,
  onDayPress,
  getAccessibilityLabel,
  theme,
}: {
  cell: ContributionDayCell;
  cellSize: number;
  onDayPress?: (date: string) => void;
  getAccessibilityLabel: (worthCount: number, date: string, isToday: boolean) => string;
  theme: ReturnType<typeof useTheme>;
}) {
  if (!cell.date) {
    return <View style={{ width: cellSize, height: cellSize }} accessible={false} />;
  }

  const backgroundColor = getHeatmapColor(
    cell.worthCount,
    theme.ratingUnrated,
    theme.ratingWorth,
  );

  return (
    <Pressable
      accessibilityLabel={getAccessibilityLabel(cell.worthCount, cell.date, cell.isToday)}
      accessibilityRole="button"
      hitSlop={6}
      onPress={() => onDayPress?.(cell.date!)}
      style={[
        {
          width: cellSize,
          height: cellSize,
          borderRadius: Radius.sm,
          backgroundColor,
        },
        cell.isToday && {
          borderWidth: 2,
          borderColor: theme.text,
        },
      ]}
    />
  );
}

export function ContributionGrid({
  rows,
  layoutMode,
  weekCount,
  onDayPress,
}: ContributionGridProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const profile = useAppProfile();
  const scrollRef = useRef<ScrollView>(null);
  const { width: windowWidth } = useWindowDimensions();

  const horizontalPadding = Spacing.four * 2;
  const availableWidth = Math.min(windowWidth, 800) - horizontalPadding;
  const columnCount = getColumnCount(layoutMode, weekCount);
  const cellSize = computeContributionCellSize(availableWidth, columnCount, CELL_GAP);

  const gridWidth = columnCount * cellSize + Math.max(0, columnCount - 1) * CELL_GAP;
  const needsHorizontalScroll = gridWidth > availableWidth;

  const title =
    layoutMode === "weekStrip"
      ? t("today.heatmap.titleThisWeek")
      : t("today.heatmap.titleLastWeeks", { count: weekCount });

  const weekdayLabels = useMemo(
    () => getWeekdayLabels(profile.weekStartsOn),
    [profile.weekStartsOn],
  );

  useEffect(() => {
    if (needsHorizontalScroll) {
      scrollRef.current?.scrollToEnd({ animated: false });
    }
  }, [rows, needsHorizontalScroll]);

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

  const renderRow = (weekdayRow: ContributionWeekRow, rowIndex: number) => (
    <View key={`weekday-${rowIndex}`} style={[styles.weekdayRow, { gap: CELL_GAP }]}>
      {weekdayRow.map((cell, colIndex) => (
        <ContributionCell
          key={cell.date ?? `pad-${rowIndex}-${colIndex}`}
          cell={cell}
          cellSize={cellSize}
          getAccessibilityLabel={getAccessibilityLabel}
          onDayPress={onDayPress}
          theme={theme}
        />
      ))}
    </View>
  );

  const gridContent = (
    <View style={[styles.grid, { gap: CELL_GAP }]}>
      {layoutMode === "weekStrip" ? (
        <>
          <View style={[styles.weekdayLabelRow, { gap: CELL_GAP }]}>
            {weekdayLabels.map((weekday) => (
              <ThemedText
                key={`label-${weekday}`}
                type="default"
                themeColor="textSecondary"
                style={[styles.weekdayLabel, { width: cellSize }]}
              >
                {t(`schedule.weekdays.${weekday}`)}
              </ThemedText>
            ))}
          </View>
          {rows.map((weekdayRow, rowIndex) => renderRow(weekdayRow, rowIndex))}
        </>
      ) : (
        rows.map((weekdayRow, rowIndex) => renderRow(weekdayRow, rowIndex))
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <ThemedText type="default" themeColor="textSecondary" style={styles.title}>
        {title}
      </ThemedText>
      {needsHorizontalScroll ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {gridContent}
        </ScrollView>
      ) : (
        gridContent
      )}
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
  weekdayLabelRow: {
    flexDirection: "row",
  },
  weekdayLabel: {
    fontSize: 10,
    lineHeight: 12,
    textAlign: "center",
  },
});
