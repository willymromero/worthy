import { DateTime } from "luxon";

import type { ContributionWeekRow } from "../types/contribution-grid";

import { MAX_WEEKS_IN_GRID } from "./get-adaptive-week-count";

const DAYS_IN_WEEK = 7;

export function getWeekStart(isoDate: string, weekStartsOn: number): string {
  const date = DateTime.fromISO(isoDate);
  const daysBack = (date.weekday - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK;
  const weekStart = date.minus({ days: daysBack }).toISODate();

  if (!weekStart) {
    throw new Error(`Invalid week start for date: ${isoDate}`);
  }

  return weekStart;
}

export function getContributionDateRange(
  today: string,
  weekStartsOn: number,
  weekCount: number = MAX_WEEKS_IN_GRID,
): { startDate: string; endDate: string } {
  const endWeekStart = getWeekStart(today, weekStartsOn);
  const startDate = DateTime.fromISO(endWeekStart)
    .minus({ weeks: weekCount - 1 })
    .toISODate();

  if (!startDate) {
    throw new Error(`Invalid contribution range for today: ${today}`);
  }

  return { startDate, endDate: today };
}

/** GitHub-style layout: 7 weekday rows × N week columns (oldest → newest left to right). */
export function buildContributionWeeks(
  today: string,
  weekStartsOn: number,
  worthCountsByDate: Record<string, number>,
  weekCount: number = MAX_WEEKS_IN_GRID,
): ContributionWeekRow[] {
  const endWeekStart = getWeekStart(today, weekStartsOn);
  const gridWeekStart = DateTime.fromISO(endWeekStart)
    .minus({ weeks: weekCount - 1 })
    .toISODate();

  if (!gridWeekStart) {
    throw new Error(`Invalid grid week start for today: ${today}`);
  }

  const rows: ContributionWeekRow[] = [];

  for (let weekdayIndex = 0; weekdayIndex < DAYS_IN_WEEK; weekdayIndex += 1) {
    const weekdayRow: ContributionWeekRow = [];

    for (let weekIndex = 0; weekIndex < weekCount; weekIndex += 1) {
      const date = DateTime.fromISO(gridWeekStart)
        .plus({ days: weekIndex * DAYS_IN_WEEK + weekdayIndex })
        .toISODate();

      if (!date || date > today) {
        weekdayRow.push({ date: null, worthCount: 0, isToday: false });
        continue;
      }

      weekdayRow.push({
        date,
        worthCount: worthCountsByDate[date] ?? 0,
        isToday: date === today,
      });
    }

    rows.push(weekdayRow);
  }

  return rows;
}
