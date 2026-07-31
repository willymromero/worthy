import type {
  HourRating,
  ScheduleBlock,
  UserProfile,
} from "@/common/db/types";

import type {
  BackupDay,
  BackupHourRating,
  BackupProfile,
  BackupScheduleBlock,
  BackupV1,
} from "../types/backup-v1";

export function profileToBackupProfile(profile: UserProfile): BackupProfile {
  return {
    id: profile.id,
    timezone: profile.timezone,
    locale: profile.locale,
    weekStartsOn: profile.weekStartsOn as 0 | 1,
    createdAt: profile.createdAt,
  };
}

export function scheduleBlockToBackupBlock(block: ScheduleBlock): BackupScheduleBlock {
  return {
    id: block.id,
    weekday: block.weekday,
    startHour: block.startHour,
    endHour: block.endHour,
    label: block.label,
    color: block.color,
    createdAt: block.createdAt,
    updatedAt: block.updatedAt,
  };
}

export function hourRatingToBackupRating(rating: HourRating): BackupHourRating {
  return {
    id: rating.id,
    hour: rating.hour,
    worth: rating.worth === 1,
    timezone: rating.timezone,
    createdAt: rating.createdAt,
    updatedAt: rating.updatedAt,
  };
}

export function groupRatingsIntoDays(ratings: HourRating[]): BackupDay[] {
  const byDate = new Map<string, BackupHourRating[]>();

  for (const rating of ratings) {
    const backupRating = hourRatingToBackupRating(rating);
    const existing = byDate.get(rating.date) ?? [];
    existing.push(backupRating);
    byDate.set(rating.date, existing);
  }

  return [...byDate.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([date, dayRatings]) => ({
      date,
      ratings: dayRatings.sort((left, right) => left.hour - right.hour),
    }));
}

export function computeBackupMeta(
  days: BackupDay[],
  blocks: BackupScheduleBlock[],
): NonNullable<BackupV1["meta"]> {
  const dates = days.map((day) => day.date).sort();
  const totalRatings = days.reduce((sum, day) => sum + day.ratings.length, 0);

  return {
    totalDays: days.length,
    totalRatings,
    totalScheduleBlocks: blocks.length,
    dateRange: {
      earliest: dates[0] ?? null,
      latest: dates.at(-1) ?? null,
    },
  };
}

export function buildBackupV1(params: {
  profile: UserProfile;
  blocks: ScheduleBlock[];
  ratings: HourRating[];
  exportedAt: string;
  appVersion: string;
}): BackupV1 {
  const blocks = params.blocks.map(scheduleBlockToBackupBlock);
  const days = groupRatingsIntoDays(params.ratings);

  return {
    schemaVersion: 1,
    exportedAt: params.exportedAt,
    appVersion: params.appVersion,
    profile: profileToBackupProfile(params.profile),
    schedule: { blocks },
    days,
    meta: computeBackupMeta(days, blocks),
  };
}

export function flattenBackupRatings(backup: BackupV1): HourRating[] {
  return backup.days.flatMap((day) =>
    day.ratings.map((rating) => backupRatingToHourRating(day.date, rating)),
  );
}

export function backupBlocksToScheduleBlocks(backup: BackupV1): ScheduleBlock[] {
  return backup.schedule.blocks.map(backupBlockToScheduleBlock);
}

export function backupProfileToUserProfile(
  backupProfile: BackupProfile,
  deviceTimezone: string,
  existing?: UserProfile,
): UserProfile {
  const now = existing?.updatedAt ?? backupProfile.createdAt;

  return {
    id: existing?.id ?? backupProfile.id,
    createdAt: existing?.createdAt ?? backupProfile.createdAt,
    timezone: deviceTimezone,
    locale: backupProfile.locale ?? null,
    weekStartsOn: backupProfile.weekStartsOn,
    updatedAt: now,
  };
}

export function backupRatingToHourRating(
  date: string,
  rating: BackupHourRating,
): HourRating {
  return {
    id: rating.id,
    date,
    hour: rating.hour,
    worth: rating.worth ? 1 : 0,
    timezone: rating.timezone,
    createdAt: rating.createdAt,
    updatedAt: rating.updatedAt,
  };
}

export function backupBlockToScheduleBlock(block: BackupScheduleBlock): ScheduleBlock {
  return {
    id: block.id,
    weekday: block.weekday,
    startHour: block.startHour,
    endHour: block.endHour,
    label: block.label,
    color: block.color,
    createdAt: block.createdAt,
    updatedAt: block.updatedAt,
  };
}
