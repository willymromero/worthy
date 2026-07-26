import type { HourRating } from "@/common/db/types";

import { buildHourViewModels } from "../hour-to-view-model";

const NYC = "America/New_York";
const instantAt1430 = new Date("2026-06-12T18:30:00.000Z");

describe("hour-to-view-model", () => {
  describe("U-3.1", () => {
    it("maps worth: 1 to worth state", () => {
      const ratings: HourRating[] = [
        {
          id: "r1",
          date: "2026-06-12",
          hour: 8,
          worth: 1,
          timezone: NYC,
          createdAt: "2026-06-12T12:00:00.000Z",
          updatedAt: "2026-06-12T12:00:00.000Z",
        },
      ];

      const hours = buildHourViewModels("2026-06-12", NYC, ratings, instantAt1430);
      const hour8 = hours.find((hour) => hour.hour === 8);

      expect(hour8?.state).toBe("worth");
    });

    it("maps worth: 0 to notWorth state and missing ratings to unrated", () => {
      const ratings: HourRating[] = [
        {
          id: "r1",
          date: "2026-06-12",
          hour: 9,
          worth: 0,
          timezone: NYC,
          createdAt: "2026-06-12T12:00:00.000Z",
          updatedAt: "2026-06-12T12:00:00.000Z",
        },
      ];

      const hours = buildHourViewModels("2026-06-12", NYC, ratings, instantAt1430);

      expect(hours.find((hour) => hour.hour === 9)?.state).toBe("notWorth");
      expect(hours.find((hour) => hour.hour === 0)?.state).toBe("unrated");
    });

    it("returns visible hours in descending order (current hour first)", () => {
      const hours = buildHourViewModels("2026-06-12", NYC, [], instantAt1430);

      expect(hours.map((hour) => hour.hour)).toEqual([
        14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0,
      ]);
      expect(hours[0]?.isCurrentHour).toBe(true);
    });
  });
});
