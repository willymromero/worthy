import type { HourRating } from "@/common/db/types";

export function getWorthCount(ratings: HourRating[]): number {
  return ratings.filter((rating) => rating.worth === 1).length;
}
