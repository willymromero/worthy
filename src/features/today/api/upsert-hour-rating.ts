import { and, eq } from "drizzle-orm";

import type { AppDatabase } from "@/common/db/ensure-profile";
import { fromHourRating, toHourRating } from "@/common/db/mappers/hour-rating";
import type { HourRating } from "@/common/db/types";
import { hourSchema } from "@/common/validation/hour";
import { isHourVisible } from "@/common/utils/date";
import { toUtcIso } from "@/common/utils/to-utc-iso";
import { createUuid } from "@/common/utils/uuid";
import { hourRating } from "../../../../db/schema";

export type UpsertHourRatingInput = {
  date: string;
  hour: number;
  worth: boolean;
  timezone: string;
};

export async function upsertHourRating(
  database: AppDatabase,
  input: UpsertHourRatingInput,
  instant: Date = new Date(),
): Promise<HourRating> {
  const parsedHour = hourSchema.safeParse(input.hour);

  if (!parsedHour.success) {
    throw new Error(`Invalid hour: ${input.hour}`);
  }

  if (!isHourVisible(input.date, input.hour, input.timezone, instant)) {
    throw new Error(`Hour ${input.hour} is not visible for ${input.date}`);
  }

  const worth = input.worth ? 1 : 0;
  const now = toUtcIso(instant);

  const existing = await database
    .select()
    .from(hourRating)
    .where(
      and(
        eq(hourRating.date, input.date),
        eq(hourRating.hour, input.hour),
        eq(hourRating.timezone, input.timezone),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    const current = toHourRating(existing[0]);
    const updated: HourRating = {
      ...current,
      worth,
      updatedAt: now,
    };

    await database
      .update(hourRating)
      .set(fromHourRating(updated))
      .where(eq(hourRating.id, current.id));

    return updated;
  }

  const created: HourRating = {
    id: createUuid(),
    date: input.date,
    hour: input.hour,
    worth,
    timezone: input.timezone,
    createdAt: now,
    updatedAt: now,
  };

  await database.insert(hourRating).values(fromHourRating(created));

  return created;
}
