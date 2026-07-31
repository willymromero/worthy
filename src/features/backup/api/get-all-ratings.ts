import { asc } from "drizzle-orm";

import type { AppDatabase } from "@/common/db/ensure-profile";
import { toHourRating } from "@/common/db/mappers/hour-rating";
import type { HourRating } from "@/common/db/types";
import { hourRating } from "../../../../db/schema";

export async function getAllRatings(database: AppDatabase): Promise<HourRating[]> {
  const rows = await database
    .select()
    .from(hourRating)
    .orderBy(asc(hourRating.date), asc(hourRating.hour));

  return rows.map(toHourRating);
}
