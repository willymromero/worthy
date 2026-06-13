import { DateTime } from "luxon";

import { getWeekStart } from "./build-contribution-weeks";

export const MIN_WEEKS_IN_GRID = 1;
export const MAX_WEEKS_IN_GRID = 12;

export function getAdaptiveWeekCount(
  today: string,
  weekStartsOn: number,
  worthCountsByDate: Record<string, number>,
): number {
  const ratedDates = Object.keys(worthCountsByDate)
    .filter((date) => date <= today)
    .sort();

  if (ratedDates.length === 0) {
    return MIN_WEEKS_IN_GRID;
  }

  const firstRated = ratedDates[0];
  const startWeek = getWeekStart(firstRated, weekStartsOn);
  const endWeek = getWeekStart(today, weekStartsOn);
  const span =
    Math.floor(
      DateTime.fromISO(endWeek).diff(DateTime.fromISO(startWeek), "weeks").weeks,
    ) + 1;

  return Math.min(MAX_WEEKS_IN_GRID, Math.max(MIN_WEEKS_IN_GRID, span));
}
