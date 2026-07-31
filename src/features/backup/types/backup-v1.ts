import { z } from "zod";

import { isValidIanaTimezone } from "@/common/utils/timezone";
import {
  blockColorSchema,
  endHourSchema,
  startHourSchema,
  weekdaySchema,
} from "@/common/validation/schedule-block";
import { hourSchema } from "@/common/validation/hour";

export type ImportMode = "merge" | "replace";

const uuidSchema = z.uuid();

const utcIsoSchema = z
  .string()
  .refine((value) => value.endsWith("Z") && !Number.isNaN(Date.parse(value)), {
    message: "Timestamp must be UTC ISO 8601 ending with Z",
  });

const localDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const ianaTimezoneSchema = z.string().refine(isValidIanaTimezone, {
  message: "Invalid IANA timezone",
});

export const backupProfileSchema = z.object({
  id: uuidSchema,
  timezone: ianaTimezoneSchema,
  locale: z.string().min(2).nullable().optional(),
  weekStartsOn: z.union([z.literal(0), z.literal(1)]),
  createdAt: utcIsoSchema,
});

export const backupScheduleBlockSchema = z.object({
  id: uuidSchema,
  weekday: weekdaySchema,
  startHour: startHourSchema,
  endHour: endHourSchema,
  label: z.string().trim().min(1),
  color: blockColorSchema,
  createdAt: utcIsoSchema,
  updatedAt: utcIsoSchema,
});

export const backupHourRatingSchema = z.object({
  id: uuidSchema,
  hour: hourSchema,
  worth: z.boolean(),
  timezone: ianaTimezoneSchema,
  createdAt: utcIsoSchema,
  updatedAt: utcIsoSchema,
});

export const backupDaySchema = z.object({
  date: localDateSchema,
  ratings: z.array(backupHourRatingSchema).min(1),
});

export const backupMetaSchema = z
  .object({
    totalDays: z.number().int().nonnegative(),
    totalRatings: z.number().int().nonnegative(),
    totalScheduleBlocks: z.number().int().nonnegative(),
    dateRange: z
      .object({
        earliest: localDateSchema.nullable(),
        latest: localDateSchema.nullable(),
      })
      .optional(),
  })
  .optional();

function validateUniqueRatingKeys(
  days: z.infer<typeof backupDaySchema>[],
  ctx: z.RefinementCtx,
) {
  const seen = new Set<string>();

  for (const day of days) {
    for (const rating of day.ratings) {
      const key = `${day.date}|${rating.hour}|${rating.timezone}`;

      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          message: `Duplicate rating for ${day.date} hour ${rating.hour} in ${rating.timezone}`,
          path: ["days"],
        });
        return;
      }

      seen.add(key);
    }
  }
}

export const backupV1Schema = z
  .object({
    $schema: z.string().optional(),
    schemaVersion: z.literal(1),
    exportedAt: utcIsoSchema,
    appVersion: z.string().min(1),
    profile: backupProfileSchema,
    schedule: z.object({
      blocks: z.array(backupScheduleBlockSchema),
    }),
    days: z.array(backupDaySchema),
    meta: backupMetaSchema,
  })
  .superRefine((backup, ctx) => {
    validateUniqueRatingKeys(backup.days, ctx);
  });

export type BackupV1 = z.infer<typeof backupV1Schema>;
export type BackupProfile = z.infer<typeof backupProfileSchema>;
export type BackupScheduleBlock = z.infer<typeof backupScheduleBlockSchema>;
export type BackupHourRating = z.infer<typeof backupHourRatingSchema>;
export type BackupDay = z.infer<typeof backupDaySchema>;

export function parseBackupV1(raw: unknown): BackupV1 {
  return backupV1Schema.parse(raw);
}

export function safeParseBackupV1(raw: unknown) {
  return backupV1Schema.safeParse(raw);
}
