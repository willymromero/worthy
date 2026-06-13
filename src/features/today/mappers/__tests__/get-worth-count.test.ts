import type { HourRating } from "@/common/db/types";

import { getWorthCount } from "../get-worth-count";

function makeRating(worth: 0 | 1, hour: number): HourRating {
  return {
    id: `id-${hour}`,
    date: "2026-06-12",
    hour,
    worth,
    timezone: "America/New_York",
    createdAt: "2026-06-12T12:00:00.000Z",
    updatedAt: "2026-06-12T12:00:00.000Z",
  };
}

describe("getWorthCount", () => {
  describe("U-4.1", () => {
    it("counts only worth hours and ignores not-worth ratings", () => {
      const worthRatings = Array.from({ length: 10 }, (_, hour) => makeRating(1, hour));
      const notWorthRatings = Array.from({ length: 5 }, (_, index) =>
        makeRating(0, index + 10),
      );

      expect(getWorthCount([...worthRatings, ...notWorthRatings])).toBe(10);
    });
  });
});
