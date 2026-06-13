import type { HourViewModel } from "../../types/hour-rating";
import { findFirstUnratedHourIndex } from "../use-scroll-to-first-unrated-hour";

describe("use-scroll-to-first-unrated-hour", () => {
  describe("U-3.6", () => {
    it("returns the first unrated hour index for auto-scroll", () => {
      const hours: HourViewModel[] = [
        { hour: 0, state: "worth", isCurrentHour: false, blocks: [] },
        { hour: 1, state: "notWorth", isCurrentHour: false, blocks: [] },
        { hour: 2, state: "unrated", isCurrentHour: true, blocks: [] },
        { hour: 3, state: "unrated", isCurrentHour: false, blocks: [] },
      ];

      expect(findFirstUnratedHourIndex(hours)).toBe(2);
    });

    it("returns -1 when every visible hour is rated", () => {
      const hours: HourViewModel[] = [
        { hour: 0, state: "worth", isCurrentHour: false, blocks: [] },
        { hour: 1, state: "notWorth", isCurrentHour: true, blocks: [] },
      ];

      expect(findFirstUnratedHourIndex(hours)).toBe(-1);
    });

    it("returns -1 for an empty hour list", () => {
      expect(findFirstUnratedHourIndex([])).toBe(-1);
    });
  });
});
