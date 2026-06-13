import { useEffect, useRef, type RefObject } from "react";
import type { FlatList } from "react-native";

import type { HourViewModel } from "../types/hour-rating";

export function findFirstUnratedHourIndex(hours: HourViewModel[]): number {
  return hours.findIndex((hour) => hour.state === "unrated");
}

export function useScrollToFirstUnratedHour(
  hours: HourViewModel[],
  listRef: RefObject<FlatList<HourViewModel> | null>,
) {
  const hasScrolledRef = useRef(false);

  useEffect(() => {
    if (hasScrolledRef.current || hours.length === 0) {
      return;
    }

    const firstUnratedIndex = findFirstUnratedHourIndex(hours);

    if (firstUnratedIndex >= 0) {
      listRef.current?.scrollToIndex({
        index: firstUnratedIndex,
        animated: false,
        viewPosition: 0.3,
      });
      hasScrolledRef.current = true;
    }
  }, [hours, listRef]);

  const handleScrollToIndexFailed = () => {
    setTimeout(() => {
      const firstUnratedIndex = findFirstUnratedHourIndex(hours);
      if (firstUnratedIndex >= 0) {
        listRef.current?.scrollToIndex({
          index: firstUnratedIndex,
          animated: false,
          viewPosition: 0.3,
        });
      }
    }, 100);
  };

  return { handleScrollToIndexFailed };
}
