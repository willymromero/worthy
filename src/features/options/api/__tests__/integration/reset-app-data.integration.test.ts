import { toUtcIso } from "@/common/utils/to-utc-iso";
import { createUuid } from "@/common/utils/uuid";
import { hourRating, scheduleBlock, userProfile } from "../../../../../../db/schema";
import { ensureProfile } from "@/common/db/ensure-profile";
import { createMigratedTestDb } from "@/common/db/__tests__/integration/test-db";

import { resetAppData } from "../../reset-app-data";

describe("resetAppData integration", () => {
  it("clears ratings and schedule blocks and re-seeds profile", async () => {
    const { db } = createMigratedTestDb("reset-app-data");
    const profileId = await ensureProfile(db);
    const now = toUtcIso();

    await db.insert(hourRating).values({
      id: createUuid(),
      date: "2026-07-25",
      hour: 9,
      worth: 1,
      timezone: "America/New_York",
      createdAt: now,
      updatedAt: now,
    });

    await db.insert(scheduleBlock).values({
      id: createUuid(),
      weekday: 1,
      startHour: 7,
      endHour: 8,
      label: "Workout",
      color: "#4CAF50",
      createdAt: now,
      updatedAt: now,
    });

    const profile = await resetAppData(db);

    const ratings = await db.select().from(hourRating);
    const blocks = await db.select().from(scheduleBlock);
    const profiles = await db.select().from(userProfile);

    expect(ratings).toHaveLength(0);
    expect(blocks).toHaveLength(0);
    expect(profiles).toHaveLength(1);
    expect(profile.id).not.toBe(profileId);
    expect(profiles[0].id).toBe(profile.id);
  });
});
