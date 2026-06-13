import { getSwipeableHourCount } from "@/common/utils/date";

import type { DayProgress, HourViewModel } from "../types/hour-rating";

export function computeDayProgress(
  hours: HourViewModel[],
  date: string,
  timezone: string,
  instant: Date = new Date(),
): DayProgress {
  const rated = hours.filter((hour) => hour.state !== "unrated").length;
  const total = getSwipeableHourCount(date, timezone, instant);

  return { rated, total };
}
