import type { HourRating } from "@/common/db/types";
import { getCurrentHour, getVisibleHours } from "@/common/utils/date";

import type { HourRatingState, HourViewModel } from "../types/hour-rating";

function ratingToState(worth: 0 | 1): HourRatingState {
  return worth === 1 ? "worth" : "notWorth";
}

export function buildHourViewModels(
  date: string,
  timezone: string,
  ratings: HourRating[],
  instant: Date = new Date(),
): HourViewModel[] {
  const visibleHours = getVisibleHours(date, timezone, instant);
  const currentHour = getCurrentHour(timezone, instant);
  const ratingByHour = new Map(ratings.map((rating) => [rating.hour, rating]));

  return visibleHours.map((hour) => {
    const rating = ratingByHour.get(hour);

    return {
      hour,
      state: rating ? ratingToState(rating.worth) : "unrated",
      isCurrentHour: hour === currentHour,
      blocks: [],
    };
  });
}
