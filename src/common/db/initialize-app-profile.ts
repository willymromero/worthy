import { ensureProfile } from "./ensure-profile";
import { syncProfileTimezone } from "./sync-profile-timezone";
import type { AppDatabase } from "./ensure-profile";
import type { UserProfile } from "./types";

export async function initializeAppProfile(database: AppDatabase): Promise<UserProfile> {
  await ensureProfile(database);
  return syncProfileTimezone(database);
}
