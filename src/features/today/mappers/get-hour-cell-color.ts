import type { ThemeColor } from "@/constants/theme";

import type { HourRatingState } from "../types/hour-rating";

export function getHourCellColor(state: HourRatingState | null): ThemeColor {
  if (state === "worth") {
    return "ratingWorth";
  }

  if (state === "notWorth") {
    return "ratingNotWorth";
  }

  return "ratingUnrated";
}
