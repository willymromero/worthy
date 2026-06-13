import { useEffect, useRef } from "react";
import { FlatList, StyleSheet } from "react-native";

import { Spacing } from "@/constants/theme";

import type { HourViewModel } from "../types/hour-rating";
import { HourListRow } from "./hour-list-row";

type HourListProps = {
  hours: HourViewModel[];
  onRateHour: (hour: number, worth: boolean) => void;
};

export function HourList({ hours, onRateHour }: HourListProps) {
  const listRef = useRef<FlatList<HourViewModel>>(null);
  const hasScrolledRef = useRef(false);

  useEffect(() => {
    if (hasScrolledRef.current || hours.length === 0) {
      return;
    }

    const firstUnratedIndex = hours.findIndex((hour) => hour.state === "unrated");

    if (firstUnratedIndex >= 0) {
      listRef.current?.scrollToIndex({
        index: firstUnratedIndex,
        animated: false,
        viewPosition: 0.3,
      });
      hasScrolledRef.current = true;
    }
  }, [hours]);

  return (
    <FlatList
      ref={listRef}
      data={hours}
      keyExtractor={(item) => String(item.hour)}
      contentContainerStyle={styles.listContent}
      onScrollToIndexFailed={() => {
        // Retry after layout when list is not measured yet.
        setTimeout(() => {
          const firstUnratedIndex = hours.findIndex((hour) => hour.state === "unrated");
          if (firstUnratedIndex >= 0) {
            listRef.current?.scrollToIndex({
              index: firstUnratedIndex,
              animated: false,
              viewPosition: 0.3,
            });
          }
        }, 100);
      }}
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
