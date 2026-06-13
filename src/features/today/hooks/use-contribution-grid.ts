import { useCallback, useEffect, useState } from "react";
import { AppState, type AppStateStatus } from "react-native";

import { useAppProfile } from "@/common/app/AppProfileContext";
import { db } from "@/common/db/client";
import { getTodayLocal } from "@/common/utils/date";

import { getContributionWorthCounts } from "../api/get-contribution-worth-counts";
import { buildWeekStrip } from "../mappers/build-week-strip";
import {
  buildContributionWeeks,
  getContributionDateRange,
} from "../mappers/build-contribution-weeks";
import {
  getAdaptiveWeekCount,
  MAX_WEEKS_IN_GRID,
} from "../mappers/get-adaptive-week-count";
import type {
  ContributionLayoutMode,
  ContributionWeekRow,
} from "../types/contribution-grid";

const CLOCK_INTERVAL_MS = 60_000;

type ContributionGridState = {
  rows: ContributionWeekRow[];
  weekCount: number;
  layoutMode: ContributionLayoutMode;
};

async function loadContributionGrid(
  today: string,
  timezone: string,
  weekStartsOn: number,
): Promise<ContributionGridState> {
  const { startDate, endDate } = getContributionDateRange(
    today,
    weekStartsOn,
    MAX_WEEKS_IN_GRID,
  );
  const worthCountsByDate = await getContributionWorthCounts(
    db,
    timezone,
    startDate,
    endDate,
  );

  const weekCount = getAdaptiveWeekCount(today, weekStartsOn, worthCountsByDate);
  const layoutMode: ContributionLayoutMode =
    weekCount === 1 ? "weekStrip" : "heatmap";
  const rows =
    layoutMode === "weekStrip"
      ? buildWeekStrip(today, weekStartsOn, worthCountsByDate)
      : buildContributionWeeks(today, weekStartsOn, worthCountsByDate, weekCount);

  return { rows, weekCount, layoutMode };
}

export function useContributionGrid() {
  const profile = useAppProfile();
  const [clockTick, setClockTick] = useState(0);
  const [gridState, setGridState] = useState<ContributionGridState>({
    rows: [],
    weekCount: 1,
    layoutMode: "weekStrip",
  });
  const [isLoading, setIsLoading] = useState(true);

  const today = getTodayLocal(profile.timezone);
  const timezone = profile.timezone;
  const weekStartsOn = profile.weekStartsOn;

  useEffect(() => {
    let cancelled = false;

    loadContributionGrid(today, timezone, weekStartsOn)
      .then((result) => {
        if (!cancelled) {
          setGridState(result);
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
    const result = await loadContributionGrid(
      currentToday,
      profile.timezone,
      profile.weekStartsOn,
    );
    setGridState(result);
    setIsLoading(false);
  }, [profile.timezone, profile.weekStartsOn]);

  return {
    weeks: gridState.rows,
    rows: gridState.rows,
    weekCount: gridState.weekCount,
    layoutMode: gridState.layoutMode,
    today,
    isLoading,
    refresh,
  };
}
