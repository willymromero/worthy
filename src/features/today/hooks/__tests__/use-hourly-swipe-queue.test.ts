import type { HourViewModel } from "../../types/hour-rating";
import { buildHourlySwipeQueue } from "../use-hourly-swipe-queue";

describe("use-hourly-swipe-queue", () => {
  describe("U-3.2", () => {
    it("returns only unrated visible hours in chronological order", () => {
      const hours: HourViewModel[] = [
        { hour: 0, state: "worth", isCurrentHour: false, blocks: [] },
        { hour: 1, state: "unrated", isCurrentHour: false, blocks: [] },
        { hour: 2, state: "notWorth", isCurrentHour: false, blocks: [] },
        { hour: 3, state: "unrated", isCurrentHour: true, blocks: [] },
        { hour: 4, state: "unrated", isCurrentHour: false, blocks: [] },
      ];

      const queue = buildHourlySwipeQueue(hours);

      expect(queue.map((hour) => hour.hour)).toEqual([1, 3, 4]);
    });
  });
});
