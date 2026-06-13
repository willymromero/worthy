import { eq } from "drizzle-orm";
import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import type { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

import { userProfile } from "../../../db/schema";
import { toUserProfile } from "./mappers/user-profile";
import type { UserProfile } from "./types";
import { getDeviceTimezone } from "../utils/timezone";
import { toUtcIso } from "../utils/to-utc-iso";

import type * as schema from "../../../db/schema";

export type AppDatabase =
  | ExpoSQLiteDatabase<typeof schema>
  | BetterSQLite3Database<typeof schema>;

export async function syncProfileTimezone(database: AppDatabase): Promise<UserProfile> {
  const rows = await database.select().from(userProfile).limit(1);

  if (rows.length === 0) {
    throw new Error("user_profile row not found");
  }

  const deviceTimezone = getDeviceTimezone();
  const row = rows[0];

  if (row.timezone === deviceTimezone) {
    return toUserProfile(row);
  }

  const updatedAt = toUtcIso();

  await database
    .update(userProfile)
    .set({ timezone: deviceTimezone, updatedAt })
    .where(eq(userProfile.id, row.id));

  return toUserProfile({
    ...row,
    timezone: deviceTimezone,
    updatedAt,
  });
}
