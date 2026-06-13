import type { hourRating } from "../../../../db/schema";

import type { HourRating } from "../types";

type HourRatingRow = typeof hourRating.$inferSelect;
type HourRatingInsert = typeof hourRating.$inferInsert;

export function toHourRating(row: HourRatingRow): HourRating {
  return {
    id: row.id,
    date: row.date,
    hour: row.hour,
    worth: row.worth as 0 | 1,
    timezone: row.timezone,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function fromHourRating(rating: HourRating): HourRatingInsert {
  return {
    id: rating.id,
    date: rating.date,
    hour: rating.hour,
    worth: rating.worth,
    timezone: rating.timezone,
    createdAt: rating.createdAt,
    updatedAt: rating.updatedAt,
  };
}
