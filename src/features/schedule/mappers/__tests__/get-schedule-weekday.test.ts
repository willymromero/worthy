import { getScheduleWeekday } from "../get-schedule-weekday";

describe("get-schedule-weekday", () => {
  it("maps Monday local date to weekday 1", () => {
    expect(getScheduleWeekday("2026-06-15", "America/New_York")).toBe(1);
  });

  it("maps Sunday local date to weekday 0", () => {
    expect(getScheduleWeekday("2026-06-14", "America/New_York")).toBe(0);
  });
});
