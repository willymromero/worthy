import { DateTime } from "luxon";

import {
  buildContributionWeeks,
  getContributionDateRange,
  getWeekStart,
} from "../build-contribution-weeks";
import { MAX_WEEKS_IN_GRID } from "../get-adaptive-week-count";

describe("buildContributionWeeks", () => {
  const today = "2026-06-12"; // Thursday
  const weekStartsOn = 1; // Monday

  it("builds seven weekday rows with twelve week columns by default", () => {
    const rows = buildContributionWeeks(today, weekStartsOn, {});

    expect(rows).toHaveLength(7);
    expect(rows.every((row) => row.length === 12)).toBe(true);
  });

  it("builds seven weekday rows with a custom week count", () => {
    const rows = buildContributionWeeks(today, weekStartsOn, {}, 3);

    expect(rows).toHaveLength(7);
    expect(rows.every((row) => row.length === 3)).toBe(true);
  });

  it("includes exactly the active dates from grid start through today", () => {
    const rows = buildContributionWeeks(today, weekStartsOn, {});
    const activeDates = rows
      .flat()
      .map((cell) => cell.date)
      .filter((date): date is string => date !== null);

    const { startDate } = getContributionDateRange(today, weekStartsOn, MAX_WEEKS_IN_GRID);
    const expectedDays =
      DateTime.fromISO(today).diff(DateTime.fromISO(startDate), "days").days + 1;

    expect(activeDates).toHaveLength(expectedDays);
    expect(activeDates).toContain(startDate);
    expect(activeDates).toContain(today);
    expect(activeDates.reduce((latest, date) => (date > latest ? date : latest))).toBe(
      today,
    );
  });

  it("aligns the first row to weekStartsOn", () => {
    const rows = buildContributionWeeks(today, weekStartsOn, {});
    const firstColumnDates = rows
      .map((row) => row[0]?.date)
      .filter((date): date is string => date !== null);

    expect(firstColumnDates[0]).toBe(getWeekStart(firstColumnDates[0], weekStartsOn));
  });

  it("marks today and merges worth counts", () => {
    const rows = buildContributionWeeks(today, weekStartsOn, {
      [today]: 10,
      "2026-06-10": 3,
    });

    const todayCell = rows.flat().find((cell) => cell.date === today);
    const pastCell = rows.flat().find((cell) => cell.date === "2026-06-10");

    expect(todayCell?.isToday).toBe(true);
    expect(todayCell?.worthCount).toBe(10);
    expect(pastCell?.worthCount).toBe(3);
  });

  it("uses null padding for future days in the current week column", () => {
    const rows = buildContributionWeeks(today, weekStartsOn, {});
    const futureCells = rows
      .flat()
      .filter((cell) => cell.date !== null && cell.date > today);

    expect(futureCells).toHaveLength(0);
    expect(rows.some((row) => row[row.length - 1]?.date === null)).toBe(true);
  });
});
