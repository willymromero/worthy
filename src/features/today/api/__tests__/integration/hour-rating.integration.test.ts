import { getDayRatings } from "../../get-day-ratings";
import { upsertHourRating } from "../../upsert-hour-rating";
import { createMigratedTestDb } from "@/common/db/__tests__/integration/test-db";

const NYC = "America/New_York";
const instantAt1430 = new Date("2026-06-12T18:30:00.000Z");

describe("hour rating API integration", () => {
  describe("I-3.1", () => {
    it("creates row with UUID, timezone snapshot, and UTC timestamps", async () => {
      const { db } = createMigratedTestDb("i-3-1");

      const rating = await upsertHourRating(
        db,
        {
          date: "2026-06-12",
          hour: 8,
          worth: true,
          timezone: NYC,
        },
        instantAt1430,
      );

      expect(rating.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
      expect(rating.timezone).toBe(NYC);
      expect(rating.createdAt.endsWith("Z")).toBe(true);
      expect(rating.updatedAt.endsWith("Z")).toBe(true);
      expect(rating.worth).toBe(1);
    });
  });

  describe("I-3.2", () => {
    it("updates worth and updated_at on second upsert, preserving createdAt", async () => {
      const { db } = createMigratedTestDb("i-3-2");
      const firstInstant = new Date("2026-06-12T14:00:00.000Z");
      const secondInstant = new Date("2026-06-12T15:00:00.000Z");

      const created = await upsertHourRating(
        db,
        {
          date: "2026-06-12",
          hour: 8,
          worth: true,
          timezone: NYC,
        },
        firstInstant,
      );

      const updated = await upsertHourRating(
        db,
        {
          date: "2026-06-12",
          hour: 8,
          worth: false,
          timezone: NYC,
        },
        secondInstant,
      );

      expect(updated.id).toBe(created.id);
      expect(updated.createdAt).toBe(created.createdAt);
      expect(updated.worth).toBe(0);
      expect(updated.updatedAt).toBe("2026-06-12T15:00:00.000Z");
      expect(updated.updatedAt).not.toBe(created.updatedAt);
    });
  });

  describe("I-3.3", () => {
    it("getDayRatings filters by date and timezone", async () => {
      const { db } = createMigratedTestDb("i-3-3");

      await upsertHourRating(
        db,
        { date: "2026-06-12", hour: 8, worth: true, timezone: NYC },
        instantAt1430,
      );
      await upsertHourRating(
        db,
        { date: "2026-06-12", hour: 9, worth: false, timezone: NYC },
        instantAt1430,
      );
      await upsertHourRating(
        db,
        { date: "2026-06-11", hour: 8, worth: true, timezone: NYC },
        instantAt1430,
      );
      await upsertHourRating(
        db,
        { date: "2026-06-12", hour: 10, worth: true, timezone: "Europe/Madrid" },
        instantAt1430,
      );

      const ratings = await getDayRatings(db, "2026-06-12", NYC);

      expect(ratings).toHaveLength(2);
      expect(ratings.map((rating) => rating.hour).sort()).toEqual([8, 9]);
    });
  });

  describe("I-3.4", () => {
    it("rejects invalid hour 24", async () => {
      const { db } = createMigratedTestDb("i-3-4");

      await expect(
        upsertHourRating(
          db,
          { date: "2026-06-12", hour: 24, worth: true, timezone: NYC },
          instantAt1430,
        ),
      ).rejects.toThrow("Invalid hour: 24");
    });

    it("rejects invisible future hour on today", async () => {
      const { db } = createMigratedTestDb("i-3-4-future");

      await expect(
        upsertHourRating(
          db,
          { date: "2026-06-12", hour: 15, worth: true, timezone: NYC },
          instantAt1430,
        ),
      ).rejects.toThrow("Hour 15 is not visible");
    });
  });
});
