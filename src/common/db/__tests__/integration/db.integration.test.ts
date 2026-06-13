import { eq } from "drizzle-orm";

import { toUtcIso } from "@/common/utils/to-utc-iso";
import { createUuid } from "@/common/utils/uuid";
import { hourRating, scheduleBlock, userProfile } from "../../../../../db/schema";
import { ensureProfile } from "../../ensure-profile";
import { toHourRating } from "../../mappers/hour-rating";

import {
  applyMigrationSql,
  createMigratedTestDb,
  createTestDb,
  readMigrationSql,
} from "./test-db";

describe("database integration", () => {
  it("I-0.1 migration SQL creates user_profile and hour_rating tables", () => {
    const { sqlite } = createTestDb("i-0-1");
    applyMigrationSql(sqlite);

    const tables = sqlite
      .prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
      )
      .all()
      .map((row) => (row as { name: string }).name);

    expect(tables).toContain("user_profile");
    expect(tables).toContain("hour_rating");
    expect(tables).toContain("schedule_block");
  });

  it("I-0.2 ensureProfile creates profile once; second call returns same id", async () => {
    const { db } = createMigratedTestDb("i-0-2");

    const firstId = await ensureProfile(db);
    const secondId = await ensureProfile(db);

    expect(firstId).toBe(secondId);
  });

  it("I-0.3 hour_rating CRUD round-trip updates worth and updated_at", async () => {
    const { db } = createMigratedTestDb("i-0-3");
    const createdAt = toUtcIso(new Date("2026-06-12T10:00:00.000Z"));
    const id = createUuid();

    await db.insert(hourRating).values({
      id,
      date: "2026-06-12",
      hour: 8,
      worth: 1,
      timezone: "America/New_York",
      createdAt,
      updatedAt: createdAt,
    });

    const updatedAt = toUtcIso(new Date("2026-06-12T11:00:00.000Z"));
    await db
      .update(hourRating)
      .set({ worth: 0, updatedAt })
      .where(eq(hourRating.id, id));

    const [row] = await db
      .select()
      .from(hourRating)
      .where(eq(hourRating.id, id));

    const rating = toHourRating(row);
    expect(rating.worth).toBe(0);
    expect(rating.updatedAt).toBe(updatedAt);
    expect(rating.updatedAt.endsWith("Z")).toBe(true);
  });

  it("I-0.4 duplicate date, hour, timezone insert fails", async () => {
    const { db } = createMigratedTestDb("i-0-4");
    const now = toUtcIso();

    await db.insert(hourRating).values({
      id: createUuid(),
      date: "2026-06-12",
      hour: 9,
      worth: 1,
      timezone: "America/New_York",
      createdAt: now,
      updatedAt: now,
    });

    await expect(
      db.insert(hourRating).values({
        id: createUuid(),
        date: "2026-06-12",
        hour: 9,
        worth: 0,
        timezone: "America/New_York",
        createdAt: now,
        updatedAt: now,
      }),
    ).rejects.toThrow();
  });

  it("I-0.5 re-applying migration SQL on populated DB does not drop data", async () => {
    const { db, sqlite } = createMigratedTestDb("i-0-5");
    await ensureProfile(db);

    const now = toUtcIso();
    await db.insert(hourRating).values({
      id: createUuid(),
      date: "2026-06-12",
      hour: 10,
      worth: 1,
      timezone: "America/New_York",
      createdAt: now,
      updatedAt: now,
    });

    const profileCountBefore = (await db.select().from(userProfile)).length;
    const ratingCountBefore = (await db.select().from(hourRating)).length;

    try {
      applyMigrationSql(sqlite, readMigrationSql());
    } catch {
      // CREATE TABLE on existing schema fails; migrations must not drop data (AC-0.2).
    }

    const profileCountAfter = (await db.select().from(userProfile)).length;
    const ratingCountAfter = (await db.select().from(hourRating)).length;

    expect(profileCountAfter).toBe(profileCountBefore);
    expect(ratingCountAfter).toBe(ratingCountBefore);
  });

  it("AC-0.5 schedule_block.color rejects insert when null", async () => {
    const { db } = createMigratedTestDb("ac-0-5");
    const now = toUtcIso();

    await expect(
      db.insert(scheduleBlock).values({
        id: createUuid(),
        weekday: 1,
        startHour: 7,
        endHour: 8,
        label: "Workout",
        color: null as unknown as string,
        createdAt: now,
        updatedAt: now,
      }),
    ).rejects.toThrow();
  });
});
