import { and, eq } from "drizzle-orm";

import type { AppDatabase } from "@/common/db/ensure-profile";
import { toHourRating } from "@/common/db/mappers/hour-rating";
import type { HourRating } from "@/common/db/types";
import { hourRating } from "../../../../db/schema";

export async function getDayRatings(
  database: AppDatabase,
  date: string,
  timezone: string,
): Promise<HourRating[]> {
  const rows = await database
    .select()
    .from(hourRating)
    .where(and(eq(hourRating.date, date), eq(hourRating.timezone, timezone)));

  return rows.map(toHourRating);
}
