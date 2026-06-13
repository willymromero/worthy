import type { HourViewModel } from "../../types/hour-rating";
import { computeDayProgress } from "../compute-day-progress";

const NYC = "America/New_York";
const instantAt1000 = new Date("2026-06-12T14:00:00.000Z");

describe("compute-day-progress", () => {
  describe("U-3.3", () => {
    it("returns 3 rated of 11 visible hours", () => {
      const hours: HourViewModel[] = Array.from({ length: 11 }, (_, hour) => ({
        hour,
        state: hour < 3 ? "worth" : "unrated",
        isCurrentHour: hour === 10,
        blocks: [],
      }));

      const progress = computeDayProgress(hours, "2026-06-12", NYC, instantAt1000);

      expect(progress).toEqual({ rated: 3, total: 11 });
    });
  });
});
