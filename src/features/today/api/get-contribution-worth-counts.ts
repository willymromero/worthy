import { and, eq, gte, lte, sql } from "drizzle-orm";

import type { AppDatabase } from "@/common/db/ensure-profile";
import { hourRating } from "../../../../db/schema";

export async function getContributionWorthCounts(
  database: AppDatabase,
  timezone: string,
  startDate: string,
  endDate: string,
): Promise<Record<string, number>> {
  const rows = await database
    .select({
      date: hourRating.date,
      worthCount: sql<number>`sum(case when ${hourRating.worth} = 1 then 1 else 0 end)`,
    })
    .from(hourRating)
    .where(
      and(
        eq(hourRating.timezone, timezone),
        gte(hourRating.date, startDate),
        lte(hourRating.date, endDate),
      ),
    )
    .groupBy(hourRating.date);

  return Object.fromEntries(
    rows.map((row) => [row.date, Number(row.worthCount)]),
  );
}
