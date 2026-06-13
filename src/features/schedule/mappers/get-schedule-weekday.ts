import { DateTime } from "luxon";

/** Schema weekday: 0=Sun … 6=Sat from a local YYYY-MM-DD in IANA zone. */
export function getScheduleWeekday(date: string, timezone: string): number {
  const luxonWeekday = DateTime.fromISO(date, { zone: timezone }).weekday;
  return luxonWeekday === 7 ? 0 : luxonWeekday;
}
