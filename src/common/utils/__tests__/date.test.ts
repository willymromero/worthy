import {
  getSwipeableHourCount,
  getVisibleHours,
  isHourVisible,
} from "../date";

const NYC = "America/New_York";

describe("date utilities", () => {
  const instantAt1430 = new Date("2026-06-12T18:30:00.000Z");

  describe("U-1.3 / AC-1.3", () => {
    it("returns visible hours from 0 through current hour on today", () => {
      const today = "2026-06-12";
      const visible = getVisibleHours(today, NYC, instantAt1430);

      expect(visible).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
      expect(visible).toHaveLength(15);
    });
  });

  describe("U-1.4", () => {
    it("getSwipeableHourCount matches visible hours length", () => {
      const today = "2026-06-12";
      const visible = getVisibleHours(today, NYC, instantAt1430);

      expect(getSwipeableHourCount(today, NYC, instantAt1430)).toBe(visible.length);
    });
  });

  describe("U-1.5", () => {
    it("isHourVisible is false for future hour on today", () => {
      expect(isHourVisible("2026-06-12", 15, NYC, instantAt1430)).toBe(false);
    });
  });

  describe("U-1.6 / AC-1.4", () => {
    it("returns all 24 hours for a past date", () => {
      const pastDate = "2026-06-11";
      const visible = getVisibleHours(pastDate, NYC, instantAt1430);

      expect(visible).toHaveLength(24);
      expect(visible[0]).toBe(0);
      expect(visible[23]).toBe(23);
      expect(isHourVisible(pastDate, 23, NYC, instantAt1430)).toBe(true);
    });
  });

  describe("U-1.7", () => {
    it("handles DST spring-forward day without throwing", () => {
      const dstInstant = new Date("2026-03-08T15:00:00.000Z");
      const visible = getVisibleHours("2026-03-08", NYC, dstInstant);

      expect(visible.length).toBeGreaterThan(0);
      for (const hour of visible) {
        expect(hour).toBeGreaterThanOrEqual(0);
        expect(hour).toBeLessThanOrEqual(23);
      }
    });
  });
});
