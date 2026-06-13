export type ContributionDayCell = {
  date: string | null;
  worthCount: number;
  isToday: boolean;
};

export type ContributionWeekRow = ContributionDayCell[];

export type ContributionLayoutMode = "weekStrip" | "heatmap";
