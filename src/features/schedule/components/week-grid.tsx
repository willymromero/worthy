import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { ThemedText } from "@/components/themed-text";
import type { ScheduleBlock } from "@/common/db/types";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { getBlocksForHour } from "../mappers/get-blocks-for-hour";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);

type WeekGridProps = {
  blocks: ScheduleBlock[];
  weekStartsOn: number;
  onCellPress: (weekday: number, hour: number, cellBlocks: ScheduleBlock[]) => void;
};

function getOrderedWeekdays(weekStartsOn: number): number[] {
  return Array.from({ length: 7 }, (_, index) => (weekStartsOn + index) % 7);
}

function hexWithOpacity(hex: string, opacity: number): string {
  const normalized = hex.replace("#", "");
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export function WeekGrid({ blocks, weekStartsOn, onCellPress }: WeekGridProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const weekdays = getOrderedWeekdays(weekStartsOn);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.grid}>
        <View style={styles.headerRow}>
          <View style={styles.hourHeader} />
          {weekdays.map((weekday) => (
            <View key={`header-${weekday}`} style={styles.dayHeader}>
              <ThemedText type="small" themeColor="textSecondary" style={styles.headerText}>
                {t(`schedule.weekdays.${weekday}`)}
              </ThemedText>
            </View>
          ))}
        </View>

        {HOURS.map((hour) => (
          <View key={`hour-${hour}`} style={styles.row}>
            <View style={styles.hourLabel}>
              <ThemedText type="small" themeColor="textSecondary">
                {String(hour).padStart(2, "0")}
              </ThemedText>
            </View>

            {weekdays.map((weekday) => {
              const cellBlocks = getBlocksForHour(weekday, hour, blocks);
              const primaryBlock = cellBlocks[0];

              return (
                <Pressable
                  key={`cell-${weekday}-${hour}`}
                  accessibilityLabel={`${t(`schedule.weekdays.${weekday}`)} ${String(hour).padStart(2, "0")}:00`}
                  accessibilityRole="button"
                  onPress={() => onCellPress(weekday, hour, cellBlocks)}
                  style={[
                    styles.cell,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderColor: theme.backgroundSelected,
                    },
                    primaryBlock && {
                      backgroundColor: hexWithOpacity(primaryBlock.color, 0.35),
                      borderColor: primaryBlock.color,
                    },
                  ]}
                >
                  {primaryBlock?.startHour === hour ? (
                    <ThemedText type="small" numberOfLines={2} style={styles.cellLabel}>
                      {primaryBlock.label}
                    </ThemedText>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: Spacing.one,
  },
  headerRow: {
    flexDirection: "row",
    gap: Spacing.one,
  },
  hourHeader: {
    width: 32,
  },
  dayHeader: {
    width: 72,
    alignItems: "center",
  },
  headerText: {
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    gap: Spacing.one,
    alignItems: "stretch",
  },
  hourLabel: {
    width: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  cell: {
    width: 72,
    minHeight: 28,
    borderWidth: 1,
    borderRadius: Spacing.half,
    padding: Spacing.half,
    justifyContent: "center",
  },
  cellLabel: {
    fontSize: 10,
    lineHeight: 12,
  },
});
