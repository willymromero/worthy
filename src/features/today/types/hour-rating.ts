export type HourRatingState = "unrated" | "worth" | "notWorth";

export type HourViewModel = {
  hour: number;
  state: HourRatingState;
  isCurrentHour: boolean;
  blocks: [];
};

export type DayProgress = {
  rated: number;
  total: number;
};
