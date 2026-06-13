import { useCallback, useEffect, useState } from "react";
import { AppState, type AppStateStatus } from "react-native";

import { useAppProfile } from "@/common/app/AppProfileContext";
import { db } from "@/common/db/client";
import { getTodayLocal } from "@/common/utils/date";

import { getContributionWorthCounts } from "../api/get-contribution-worth-counts";
import {
  buildContributionWeeks,
  getContributionDateRange,
} from "../mappers/build-contribution-weeks";
import type { ContributionWeekRow } from "../types/contribution-grid";

const CLOCK_INTERVAL_MS = 60_000;

async function loadContributionWeeks(
  today: string,
  timezone: string,
  weekStartsOn: number,
): Promise<ContributionWeekRow[]> {
  const { startDate, endDate } = getContributionDateRange(today, weekStartsOn);
  const worthCountsByDate = await getContributionWorthCounts(
    db,
    timezone,
    startDate,
    endDate,
  );

  return buildContributionWeeks(today, weekStartsOn, worthCountsByDate);
}

export function useContributionGrid() {
  const profile = useAppProfile();
  const [clockTick, setClockTick] = useState(0);
  const [weeks, setWeeks] = useState<ContributionWeekRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const today = getTodayLocal(profile.timezone);
  const timezone = profile.timezone;
  const weekStartsOn = profile.weekStartsOn;

  useEffect(() => {
    let cancelled = false;

    loadContributionWeeks(today, timezone, weekStartsOn)
      .then((result) => {
        if (!cancelled) {
          setWeeks(result);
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
  }, [today, timezone, weekStartsOn, clockTick]);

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
    const currentToday = getTodayLocal(profile.timezone);
    const result = await loadContributionWeeks(
      currentToday,
      profile.timezone,
      profile.weekStartsOn,
    );
    setWeeks(result);
    setIsLoading(false);
  }, [profile.timezone, profile.weekStartsOn]);

  return {
    weeks,
    rows: weeks,
    today,
    isLoading,
    refresh,
  };
}
