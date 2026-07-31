import { eq } from "drizzle-orm";

import { createMigratedTestDb } from "@/common/db/__tests__/integration/test-db";
import { initializeAppProfile } from "@/common/db/initialize-app-profile";
import { createScheduleBlock } from "@/features/schedule/api/crud-schedule-block";
import { upsertHourRating } from "@/features/today/api/upsert-hour-rating";
import { hourRating, scheduleBlock, userProfile } from "../../../../../../db/schema";

import { exportBackup } from "../../export-backup";
import { importBackup } from "../../import-backup";
import { buildBackupV1 } from "../../../mappers/db-to-backup";
import type { BackupV1 } from "../../../types/backup-v1";

async function seedPopulatedDb(dbName: string) {
  const { db } = createMigratedTestDb(dbName);
  const profile = await initializeAppProfile(db);

  await createScheduleBlock(db, {
    weekday: 1,
    startHour: 7,
    endHour: 8,
    label: "Workout",
    color: "#43A047",
  });

  await upsertHourRating(
    db,
    {
      date: "2026-06-12",
      hour: 8,
      worth: true,
      timezone: profile.timezone,
    },
    new Date("2026-06-12T12:00:00.000Z"),
  );

  return { db, profile };
}

describe("backup API integration", () => {
  describe("I-6.1", () => {
    it("exports populated DB and restores with replace import", async () => {
      const { db } = await seedPopulatedDb("i-6-1");

      const exported = await exportBackup(db);
      expect(exported.schemaVersion).toBe(1);
      expect(exported.days[0]?.ratings[0]?.timezone).toBeTruthy();

      await db.delete(hourRating);
      await db.delete(scheduleBlock);

      await importBackup(db, exported, "replace");

      const ratings = await db.select().from(hourRating);
      const blocks = await db.select().from(scheduleBlock);

      expect(ratings).toHaveLength(1);
      expect(blocks).toHaveLength(1);
    });
  });

  describe("I-6.2", () => {
    it("merge keeps newer local rating by updatedAt", async () => {
      const { db, profile } = await seedPopulatedDb("i-6-2");

      const localRating = await upsertHourRating(
        db,
        {
          date: "2026-06-12",
          hour: 9,
          worth: true,
          timezone: profile.timezone,
        },
        new Date("2026-06-12T15:00:00.000Z"),
      );

      const backup = buildBackupV1({
        profile,
        blocks: [],
        ratings: [
          {
            ...localRating,
            worth: 0,
            updatedAt: "2026-06-12T10:00:00.000Z",
          },
        ],
        exportedAt: "2026-06-12T18:30:00.000Z",
        appVersion: "1.0.0",
      });

      await importBackup(db, backup, "merge");

      const [stored] = await db
        .select()
        .from(hourRating)
        .where(eq(hourRating.id, localRating.id));

      expect(stored.worth).toBe(1);
      expect(stored.updatedAt).toBe(localRating.updatedAt);
    });
  });

  describe("I-6.3", () => {
    it("rolls back when invalid block color fails during import", async () => {
      const { db, profile } = await seedPopulatedDb("i-6-3");

      const beforeRatings = await db.select().from(hourRating);
      const beforeBlocks = await db.select().from(scheduleBlock);

      const invalidBackup = buildBackupV1({
        profile,
        blocks: [
          {
            id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
            weekday: 1,
            startHour: 7,
            endHour: 8,
            label: "Bad color",
            color: "red",
            createdAt: "2026-02-01T08:00:00.000Z",
            updatedAt: "2026-02-01T08:00:00.000Z",
          },
        ],
        ratings: [],
        exportedAt: "2026-06-12T18:30:00.000Z",
        appVersion: "1.0.0",
      }) as BackupV1;

      let importFailed = false;

      try {
        await importBackup(db, invalidBackup, "replace");
      } catch {
        importFailed = true;
      }

      expect(importFailed).toBe(true);

      const afterRatings = await db.select().from(hourRating);
      const afterBlocks = await db.select().from(scheduleBlock);
      const [storedProfile] = await db.select().from(userProfile);

      expect(afterRatings).toEqual(beforeRatings);
      expect(afterBlocks).toEqual(beforeBlocks);
      expect(storedProfile.locale).toBe(profile.locale);
    });
  });
});
