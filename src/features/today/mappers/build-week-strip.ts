import { DateTime } from "luxon";

import type { ContributionWeekRow } from "../types/contribution-grid";

import { getWeekStart } from "./build-contribution-weeks";

const DAYS_IN_WEEK = 7;

/** Single-row layout: 7 weekday columns for the current week (weekStartsOn order). */
export function buildWeekStrip(
  today: string,
  weekStartsOn: number,
  worthCountsByDate: Record<string, number>,
): ContributionWeekRow[] {
  const weekStart = getWeekStart(today, weekStartsOn);
  const row: ContributionWeekRow = [];

  for (let weekdayIndex = 0; weekdayIndex < DAYS_IN_WEEK; weekdayIndex += 1) {
    const date = DateTime.fromISO(weekStart).plus({ days: weekdayIndex }).toISODate();

    if (!date || date > today) {
      row.push({ date: null, worthCount: 0, isToday: false });
      continue;
    }

    row.push({
      date,
      worthCount: worthCountsByDate[date] ?? 0,
      isToday: date === today,
    });
  }

  return [row];
}
