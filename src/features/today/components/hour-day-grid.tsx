import { StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";

import { formatHourRange } from "@/common/utils/timezone";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

import { getHourCellColor } from "../mappers/get-hour-cell-color";
import type { HourViewModel } from "../types/hour-rating";

type HourDayGridProps = {
  hours: HourViewModel[];
};

export function HourDayGrid({ hours }: HourDayGridProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();

  return (
    <View style={styles.grid}>
      {hours.map((hour) => {
        const colorKey = getHourCellColor(hour.state);
        const backgroundColor = theme[colorKey];
        const labelKey =
          hour.state === "worth"
            ? "today.hourGrid.worth"
            : hour.state === "notWorth"
              ? "today.hourGrid.notWorth"
              : "today.hourGrid.unrated";

        return (
          <View
            key={hour.hour}
            accessibilityLabel={`${t(labelKey)} ${formatHourRange(hour.hour, i18n.language)}`}
            accessibilityRole="image"
            style={[styles.cell, { backgroundColor }]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.one,
    justifyContent: "center",
  },
  cell: {
    width: 20,
    height: 20,
    borderRadius: Spacing.half,
  },
});
