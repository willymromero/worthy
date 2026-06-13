import { useMemo } from "react";

import type { HourViewModel } from "../types/hour-rating";

export function buildHourlySwipeQueue(hours: HourViewModel[]): HourViewModel[] {
  return hours.filter((hour) => hour.state === "unrated");
}

export function useHourlySwipeQueue(hours: HourViewModel[]) {
  const queue = useMemo(() => buildHourlySwipeQueue(hours), [hours]);
  const current = queue[0] ?? null;
  const isComplete = queue.length === 0;

  return {
    queue,
    current,
    isComplete,
    total: queue.length,
    remaining: queue.length,
  };
}
