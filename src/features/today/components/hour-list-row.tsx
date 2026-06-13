import { StyleSheet, View } from "react-native";

import { Spacing } from "@/constants/theme";

import type { HourViewModel } from "../types/hour-rating";
import { HourSwipeCard } from "./hour-swipe-card";

type HourListRowProps = {
  hour: HourViewModel;
  onRate: (worth: boolean) => void;
};

export function HourListRow({ hour, onRate }: HourListRowProps) {
  return (
    <View style={styles.row}>
      <HourSwipeCard
        hour={hour.hour}
        state={hour.state}
        isCurrentHour={hour.isCurrentHour}
        blocks={hour.blocks}
        onRate={onRate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginBottom: Spacing.three,
  },
});
