import { getContributionWorthCounts } from "../../get-contribution-worth-counts";
import { upsertHourRating } from "../../upsert-hour-rating";
import { createMigratedTestDb } from "@/common/db/__tests__/integration/test-db";

const NYC = "America/New_York";
const instant = new Date("2026-06-12T18:30:00.000Z");

describe("contribution worth counts API integration", () => {
  describe("I-4.1", () => {
    it("returns worth-only counts per date across the requested range", async () => {
      const { db } = createMigratedTestDb("i-4-1");

      await upsertHourRating(
        db,
        { date: "2026-06-10", hour: 8, worth: true, timezone: NYC },
        instant,
      );
      await upsertHourRating(
        db,
        { date: "2026-06-10", hour: 9, worth: true, timezone: NYC },
        instant,
      );
      await upsertHourRating(
        db,
        { date: "2026-06-10", hour: 10, worth: false, timezone: NYC },
        instant,
      );
      await upsertHourRating(
        db,
        { date: "2026-06-12", hour: 8, worth: true, timezone: NYC },
        instant,
      );
      await upsertHourRating(
        db,
        { date: "2026-06-12", hour: 9, worth: false, timezone: NYC },
        instant,
      );

      const counts = await getContributionWorthCounts(
        db,
        NYC,
        "2026-06-10",
        "2026-06-12",
      );

      expect(counts["2026-06-10"]).toBe(2);
      expect(counts["2026-06-12"]).toBe(1);
      expect(counts["2026-06-11"]).toBeUndefined();
    });
  });
});
