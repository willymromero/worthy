import { hourRating, scheduleBlock, userProfile } from "../../../../db/schema";

import { initializeAppProfile } from "@/common/db/initialize-app-profile";
import type { AppDatabase } from "@/common/db/ensure-profile";
import type { UserProfile } from "@/common/db/types";

export async function resetAppData(database: AppDatabase): Promise<UserProfile> {
  await database.delete(hourRating);
  await database.delete(scheduleBlock);
  await database.delete(userProfile);

  return initializeAppProfile(database);
}
