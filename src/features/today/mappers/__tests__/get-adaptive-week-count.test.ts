import { DateTime } from "luxon";

import { getWeekStart } from "../build-contribution-weeks";
import { getAdaptiveWeekCount } from "../get-adaptive-week-count";

describe("getAdaptiveWeekCount", () => {
  const today = "2026-06-12";
  const weekStartsOn = 1;

  it("returns 1 when there are no ratings", () => {
    expect(getAdaptiveWeekCount(today, weekStartsOn, {})).toBe(1);
  });

  it("returns 1 when only today is rated", () => {
    expect(getAdaptiveWeekCount(today, weekStartsOn, { [today]: 2 })).toBe(1);
  });

  it("returns 8 for an eight-week span of ratings", () => {
    const firstRated = DateTime.fromISO(today).minus({ weeks: 7 }).toISODate()!;

    expect(
      getAdaptiveWeekCount(today, weekStartsOn, {
        [firstRated]: 1,
        [today]: 3,
      }),
    ).toBe(8);
  });

  it("caps at 12 for spans longer than twelve weeks", () => {
    const firstRated = DateTime.fromISO(today).minus({ weeks: 20 }).toISODate()!;

    expect(
      getAdaptiveWeekCount(today, weekStartsOn, {
        [firstRated]: 1,
        [today]: 3,
      }),
    ).toBe(12);
  });

  it("ignores ratings after today", () => {
    expect(
      getAdaptiveWeekCount(today, weekStartsOn, {
        [today]: 1,
        "2026-06-20": 5,
      }),
    ).toBe(1);
  });

  it("aligns span to week boundaries", () => {
    const firstRated = "2026-06-10";
    const startWeek = getWeekStart(firstRated, weekStartsOn);
    const endWeek = getWeekStart(today, weekStartsOn);
    const expected =
      Math.floor(
        DateTime.fromISO(endWeek).diff(DateTime.fromISO(startWeek), "weeks").weeks,
      ) + 1;

    expect(
      getAdaptiveWeekCount(today, weekStartsOn, {
        [firstRated]: 2,
      }),
    ).toBe(expected);
  });
});
