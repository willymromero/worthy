export type ContributionDayCell = {
  date: string | null;
  worthCount: number;
  isToday: boolean;
};

export type ContributionWeekRow = ContributionDayCell[];
