import {
  backupBlocksToScheduleBlocks,
  backupProfileToUserProfile,
  backupRatingToHourRating,
  buildBackupV1,
  flattenBackupRatings,
  groupRatingsIntoDays,
  hourRatingToBackupRating,
  profileToBackupProfile,
  scheduleBlockToBackupBlock,
} from "../db-to-backup";
import type { HourRating, ScheduleBlock, UserProfile } from "@/common/db/types";

const profile: UserProfile = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  createdAt: "2026-01-15T10:00:00.000Z",
  timezone: "America/New_York",
  locale: "en",
  weekStartsOn: 1,
  updatedAt: "2026-01-15T10:00:00.000Z",
};

const block: ScheduleBlock = {
  id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  weekday: 1,
  startHour: 7,
  endHour: 8,
  label: "Workout",
  color: "#4CAF50",
  createdAt: "2026-02-01T08:00:00.000Z",
  updatedAt: "2026-02-01T08:00:00.000Z",
};

const rating: HourRating = {
  id: "c3d4e5f6-a7b8-4012-8def-123456789012",
  date: "2026-06-12",
  hour: 6,
  worth: 1,
  timezone: "America/New_York",
  createdAt: "2026-06-12T11:05:00.000Z",
  updatedAt: "2026-06-12T11:05:00.000Z",
};

describe("db-to-backup mappers", () => {
  describe("U-6.3", () => {
    it("round-trips profile, blocks, and ratings through backup shape", () => {
      const backup = buildBackupV1({
        profile,
        blocks: [block],
        ratings: [rating],
        exportedAt: "2026-06-12T18:30:00.000Z",
        appVersion: "1.0.0",
      });

      expect(profileToBackupProfile(profile)).toEqual(backup.profile);
      expect(scheduleBlockToBackupBlock(block)).toEqual(backup.schedule.blocks[0]);
      expect(hourRatingToBackupRating(rating)).toEqual(backup.days[0].ratings[0]);

      const restoredRatings = flattenBackupRatings(backup);
      const restoredBlocks = backupBlocksToScheduleBlocks(backup);
      const restoredProfile = backupProfileToUserProfile(
        backup.profile,
        "America/Los_Angeles",
        profile,
      );

      expect(restoredRatings).toEqual([rating]);
      expect(restoredBlocks).toEqual([block]);
      expect(restoredProfile.timezone).toBe("America/Los_Angeles");
      expect(restoredProfile.locale).toBe("en");
      expect(restoredProfile.weekStartsOn).toBe(1);
    });

    it("groups sparse ratings by date", () => {
      const days = groupRatingsIntoDays([
        rating,
        {
          ...rating,
          id: "d4e5f6a7-b8c9-0123-def0-234567890123",
          hour: 7,
          worth: 0,
        },
        {
          ...rating,
          id: "e5f6a7b8-c9d0-1234-ef01-345678901234",
          date: "2026-06-13",
          hour: 9,
        },
      ]);

      expect(days).toHaveLength(2);
      expect(days[0].date).toBe("2026-06-12");
      expect(days[0].ratings).toHaveLength(2);
      expect(days[1].ratings[0].hour).toBe(9);
    });

    it("maps backup ratings back to hour ratings with date", () => {
      const mapped = backupRatingToHourRating("2026-06-12", {
        id: rating.id,
        hour: 6,
        worth: true,
        timezone: "America/New_York",
        createdAt: rating.createdAt,
        updatedAt: rating.updatedAt,
      });

      expect(mapped).toEqual(rating);
    });
  });
});
