export type HourRatingState = "unrated" | "worth" | "notWorth";

export type HourBlockChip = {
  id: string;
  label: string;
  color: string;
};

export type HourViewModel = {
  hour: number;
  state: HourRatingState;
  isCurrentHour: boolean;
  blocks: HourBlockChip[];
};

export type DayProgress = {
  rated: number;
  total: number;
};
