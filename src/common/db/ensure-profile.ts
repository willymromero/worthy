import type { BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import type { ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";

import { userProfile } from "../../../db/schema";
import { getDeviceTimezone } from "../utils/timezone";
import { toUtcIso } from "../utils/to-utc-iso";
import { createUuid } from "../utils/uuid";

import type * as schema from "../../../db/schema";

export type AppDatabase =
  | ExpoSQLiteDatabase<typeof schema>
  | BetterSQLite3Database<typeof schema>;

export async function ensureProfile(database: AppDatabase): Promise<string> {
  const existing = await database.select().from(userProfile).limit(1);

  if (existing.length > 0) {
    return existing[0].id;
  }

  const now = toUtcIso();
  const id = createUuid();

  await database.insert(userProfile).values({
    id,
    createdAt: now,
    timezone: getDeviceTimezone(),
    locale: null,
    weekStartsOn: 1,
    updatedAt: now,
  });

  return id;
}
