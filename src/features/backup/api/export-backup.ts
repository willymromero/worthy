import type { AppDatabase } from "@/common/db/ensure-profile";
import { toUserProfile } from "@/common/db/mappers/user-profile";
import { getScheduleBlocks } from "@/features/schedule/api/crud-schedule-block";
import { toUtcIso } from "@/common/utils/to-utc-iso";
import { userProfile } from "../../../../db/schema";

import { getAllRatings } from "../api/get-all-ratings";
import { buildBackupV1 } from "../mappers/db-to-backup";
import type { BackupV1 } from "../types/backup-v1";

export type ExportBackupOptions = {
  appVersion?: string;
  exportedAt?: string;
};

export async function exportBackup(
  database: AppDatabase,
  options: ExportBackupOptions = {},
): Promise<BackupV1> {
  const [profileRow] = await database.select().from(userProfile).limit(1);

  if (!profileRow) {
    throw new Error("user_profile row not found");
  }

  const profile = toUserProfile(profileRow);
  const blocks = await getScheduleBlocks(database);
  const ratings = await getAllRatings(database);

  return buildBackupV1({
    profile,
    blocks,
    ratings,
    exportedAt: options.exportedAt ?? toUtcIso(),
    appVersion: options.appVersion ?? "1.0.0",
  });
}
