import { useCallback } from "react";

import { db } from "@/common/db/client";

import { upsertHourRating } from "../api/upsert-hour-rating";
import { computeDayProgress } from "../mappers/compute-day-progress";
import type { DayProgress, HourViewModel } from "../types/hour-rating";

type UseSwipeRatingParams = {
  date: string;
  timezone: string;
  hours: HourViewModel[];
  setHours: (hours: HourViewModel[]) => void;
  setProgress: (progress: DayProgress) => void;
  refresh: () => Promise<void>;
};

function applyOptimisticRating(
  hours: HourViewModel[],
  hour: number,
  worth: boolean,
): HourViewModel[] {
  const state = worth ? "worth" : "notWorth";

  return hours.map((item) =>
    item.hour === hour ? { ...item, state } : item,
  );
}

export function useSwipeRating({
  date,
  timezone,
  hours,
  setHours,
  setProgress,
  refresh,
}: UseSwipeRatingParams) {
  const rateHour = useCallback(
    async (hour: number, worth: boolean) => {
      const previousHours = hours;
      const optimisticHours = applyOptimisticRating(hours, hour, worth);
      const instant = new Date();

      setHours(optimisticHours);
      setProgress(computeDayProgress(optimisticHours, date, timezone, instant));

      try {
        await upsertHourRating(db, { date, hour, worth, timezone }, instant);
        await refresh();
      } catch {
        setHours(previousHours);
        setProgress(computeDayProgress(previousHours, date, timezone, instant));
        throw new Error(`Failed to rate hour ${hour}`);
      }
    },
    [date, timezone, hours, setHours, setProgress, refresh],
  );

  return { rateHour };
}
