import type { HourRating, ScheduleBlock } from "@/common/db/types";
import { getCurrentHour, getVisibleHours } from "@/common/utils/date";
import { getBlocksForHour } from "@/features/schedule/mappers/get-blocks-for-hour";
import { getScheduleWeekday } from "@/features/schedule/mappers/get-schedule-weekday";

import type { HourRatingState, HourViewModel } from "../types/hour-rating";

function ratingToState(worth: 0 | 1): HourRatingState {
  return worth === 1 ? "worth" : "notWorth";
}

export function buildHourViewModels(
  date: string,
  timezone: string,
  ratings: HourRating[],
  instant: Date = new Date(),
  scheduleBlocks: ScheduleBlock[] = [],
): HourViewModel[] {
  const visibleHours = getVisibleHours(date, timezone, instant);
  const currentHour = getCurrentHour(timezone, instant);
  const ratingByHour = new Map(ratings.map((rating) => [rating.hour, rating]));
  const weekday = getScheduleWeekday(date, timezone);

  return visibleHours
    .map((hour) => {
      const rating = ratingByHour.get(hour);
      const blocks = getBlocksForHour(weekday, hour, scheduleBlocks).map((block) => ({
        id: block.id,
        label: block.label,
        color: block.color,
      }));

      return {
        hour,
        state: rating ? ratingToState(rating.worth) : "unrated",
        isCurrentHour: hour === currentHour,
        blocks,
      };
    })
    .toReversed();
}
