import { useRef } from "react";
import { FlatList, StyleSheet } from "react-native";

import { Spacing } from "@/constants/theme";

import { useScrollToFirstUnratedHour } from "../hooks/use-scroll-to-first-unrated-hour";
import type { HourViewModel } from "../types/hour-rating";
import { HourListRow } from "./hour-list-row";

type HourListProps = {
  hours: HourViewModel[];
  onRateHour: (hour: number, worth: boolean) => void;
};

export function HourList({ hours, onRateHour }: HourListProps) {
  const listRef = useRef<FlatList<HourViewModel>>(null);
  const { handleScrollToIndexFailed } = useScrollToFirstUnratedHour(hours, listRef);

  return (
    <FlatList
      ref={listRef}
      data={hours}
      keyExtractor={(item) => String(item.hour)}
      contentContainerStyle={styles.listContent}
      onScrollToIndexFailed={handleScrollToIndexFailed}
      renderItem={({ item }) => (
        <HourListRow
          hour={item}
          onRate={(worth) => {
            void onRateHour(item.hour, worth);
          }}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
});
