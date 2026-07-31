import { eq } from "drizzle-orm";

import type { AppDatabase } from "@/common/db/ensure-profile";
import { fromHourRating } from "@/common/db/mappers/hour-rating";
import { fromScheduleBlock } from "@/common/db/mappers/schedule-block";
import { fromUserProfile, toUserProfile } from "@/common/db/mappers/user-profile";
import type { HourRating, ScheduleBlock, UserProfile } from "@/common/db/types";
import { scheduleBlockInputSchema } from "@/common/validation/schedule-block";
import { getDeviceTimezone } from "@/common/utils/timezone";
import { toUtcIso } from "@/common/utils/to-utc-iso";
import { hourRating, scheduleBlock, userProfile } from "../../../../db/schema";

import {
  backupBlocksToScheduleBlocks,
  backupProfileToUserProfile,
  flattenBackupRatings,
} from "./db-to-backup";
import { resolveMergeEntity } from "./resolve-merge";
import type { BackupV1, ImportMode } from "../types/backup-v1";

export type ImportBackupResult = {
  importedRatings: number;
  importedBlocks: number;
  skippedRatings: number;
  skippedBlocks: number;
  profile: UserProfile;
};

function validateScheduleBlocks(blocks: ScheduleBlock[]): void {
  for (const block of blocks) {
    const parsed = scheduleBlockInputSchema.safeParse({
      weekday: block.weekday,
      startHour: block.startHour,
      endHour: block.endHour,
      label: block.label,
      color: block.color,
    });

    if (!parsed.success) {
      throw new Error(parsed.error.issues[0]?.message ?? "Invalid schedule block");
    }
  }
}

async function getCurrentProfile(database: AppDatabase): Promise<UserProfile> {
  const rows = await database.select().from(userProfile).limit(1);

  if (rows.length === 0) {
    throw new Error("user_profile row not found");
  }

  return toUserProfile(rows[0]);
}

async function upsertRating(
  database: AppDatabase,
  rating: HourRating,
): Promise<void> {
  await database
    .insert(hourRating)
    .values(fromHourRating(rating))
    .onConflictDoUpdate({
      target: [hourRating.id],
      set: fromHourRating(rating),
    });
}

async function upsertBlock(database: AppDatabase, block: ScheduleBlock): Promise<void> {
  await database
    .insert(scheduleBlock)
    .values(fromScheduleBlock(block))
    .onConflictDoUpdate({
      target: [scheduleBlock.id],
      set: fromScheduleBlock(block),
    });
}

async function applyReplaceImport(
  database: AppDatabase,
  backup: BackupV1,
): Promise<ImportBackupResult> {
  const deviceTimezone = getDeviceTimezone();
  const currentProfile = await getCurrentProfile(database);
  const incomingRatings = flattenBackupRatings(backup);
  const incomingBlocks = backupBlocksToScheduleBlocks(backup);
  const nextProfile = backupProfileToUserProfile(
    backup.profile,
    deviceTimezone,
    currentProfile,
  );

  nextProfile.updatedAt = toUtcIso();

  await database.delete(hourRating);
  await database.delete(scheduleBlock);

  for (const rating of incomingRatings) {
    await database.insert(hourRating).values(fromHourRating(rating));
  }

  for (const block of incomingBlocks) {
    await database.insert(scheduleBlock).values(fromScheduleBlock(block));
  }

  await database
    .update(userProfile)
    .set(fromUserProfile(nextProfile))
    .where(eq(userProfile.id, nextProfile.id));

  return {
    importedRatings: incomingRatings.length,
    importedBlocks: incomingBlocks.length,
    skippedRatings: 0,
    skippedBlocks: 0,
    profile: nextProfile,
  };
}

async function applyMergeImport(
  database: AppDatabase,
  backup: BackupV1,
): Promise<ImportBackupResult> {
  const deviceTimezone = getDeviceTimezone();
  const currentProfile = await getCurrentProfile(database);
  const incomingRatings = flattenBackupRatings(backup);
  const incomingBlocks = backupBlocksToScheduleBlocks(backup);

  const existingRatings = await database.select().from(hourRating);
  const existingBlocks = await database.select().from(scheduleBlock);

  const ratingsById = new Map(existingRatings.map((row) => [row.id, row]));
  const blocksById = new Map(existingBlocks.map((row) => [row.id, row]));

  let importedRatings = 0;
  let skippedRatings = 0;
  let importedBlocks = 0;
  let skippedBlocks = 0;

  for (const rating of incomingRatings) {
    const existing = ratingsById.get(rating.id);

    if (existing && resolveMergeEntity(existing, rating) === "keep") {
      skippedRatings += 1;
      continue;
    }

    await upsertRating(database, rating);
    importedRatings += 1;
  }

  for (const block of incomingBlocks) {
    const existing = blocksById.get(block.id);

    if (existing && resolveMergeEntity(existing, block) === "keep") {
      skippedBlocks += 1;
      continue;
    }

    await upsertBlock(database, block);
    importedBlocks += 1;
  }

  const nextProfile = backupProfileToUserProfile(
    backup.profile,
    deviceTimezone,
    currentProfile,
  );
  nextProfile.updatedAt = toUtcIso();

  await database
    .update(userProfile)
    .set(fromUserProfile(nextProfile))
    .where(eq(userProfile.id, nextProfile.id));

  return {
    importedRatings,
    importedBlocks,
    skippedRatings,
    skippedBlocks,
    profile: nextProfile,
  };
}

export async function applyBackupToDb(
  database: AppDatabase,
  backup: BackupV1,
  mode: ImportMode,
): Promise<ImportBackupResult> {
  if (mode === "replace") {
    return applyReplaceImport(database, backup);
  }

  return applyMergeImport(database, backup);
}

export async function importBackupToDb(
  database: AppDatabase,
  backup: BackupV1,
  mode: ImportMode,
): Promise<ImportBackupResult> {
  validateScheduleBlocks(backupBlocksToScheduleBlocks(backup));
  return applyBackupToDb(database, backup, mode);
}
