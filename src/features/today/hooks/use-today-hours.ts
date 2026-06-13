import { useCallback, useEffect, useMemo, useState } from "react";
import { AppState, type AppStateStatus } from "react-native";

import { useAppProfile } from "@/common/app/AppProfileContext";
import { db } from "@/common/db/client";
import { getTodayLocal } from "@/common/utils/date";

import { getDayRatings } from "../api/get-day-ratings";
import { getScheduleBlocksForWeekday } from "@/features/schedule/api/crud-schedule-block";
import { getScheduleWeekday } from "@/features/schedule/mappers/get-schedule-weekday";
import { computeDayProgress } from "../mappers/compute-day-progress";
import { buildHourViewModels } from "../mappers/hour-to-view-model";
import type { DayProgress, HourViewModel } from "../types/hour-rating";

const CLOCK_INTERVAL_MS = 60_000;

type UseTodayHoursOptions = {
  date?: string;
};

async function loadTodayHours(
  date: string,
  timezone: string,
): Promise<{ hours: HourViewModel[]; progress: DayProgress }> {
  const instant = new Date();
  const ratings = await getDayRatings(db, date, timezone);
  const weekday = getScheduleWeekday(date, timezone);
  const scheduleBlocks = await getScheduleBlocksForWeekday(db, weekday);
  const hours = buildHourViewModels(
    date,
    timezone,
    ratings,
    instant,
    scheduleBlocks,
  );
  const progress = computeDayProgress(hours, date, timezone, instant);

  return { hours, progress };
}

export function useTodayHours(options: UseTodayHoursOptions = {}) {
  const profile = useAppProfile();
  const [clockTick, setClockTick] = useState(0);
  const [hours, setHours] = useState<HourViewModel[]>([]);
  const [progress, setProgress] = useState<DayProgress>({ rated: 0, total: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const date = options.date ?? getTodayLocal(profile.timezone);
  const timezone = profile.timezone;

  useEffect(() => {
    let cancelled = false;

    loadTodayHours(date, timezone)
      .then((result) => {
        if (!cancelled) {
          setHours(result.hours);
          setProgress(result.progress);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [date, timezone, clockTick]);

  useEffect(() => {
    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === "active") {
        setClockTick((tick) => tick + 1);
      }
    };

    const subscription = AppState.addEventListener("change", handleAppState);
    const interval = setInterval(() => {
      setClockTick((tick) => tick + 1);
    }, CLOCK_INTERVAL_MS);

    return () => {
      subscription.remove();
      clearInterval(interval);
    };
  }, []);

  const refresh = useCallback(async () => {
    const result = await loadTodayHours(date, timezone);
    setHours(result.hours);
    setProgress(result.progress);
    setIsLoading(false);
  }, [date, timezone]);

  const unratedCount = useMemo(
    () => hours.filter((hour) => hour.state === "unrated").length,
    [hours],
  );

  return {
    date,
    timezone,
    hours,
    setHours,
    progress,
    setProgress,
    unratedCount,
    isLoading,
    refresh,
  };
}
