export type UserProfile = {
  id: string;
  createdAt: string;
  timezone: string;
  locale: string | null;
  weekStartsOn: number;
  updatedAt: string;
};

export type HourRating = {
  id: string;
  date: string;
  hour: number;
  worth: 0 | 1;
  timezone: string;
  createdAt: string;
  updatedAt: string;
};

export type ScheduleBlock = {
  id: string;
  weekday: number;
  startHour: number;
  endHour: number;
  label: string;
  color: string;
  createdAt: string;
  updatedAt: string;
};
