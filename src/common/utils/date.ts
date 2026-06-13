import {
  getLocalDateInZone,
  getLocalHourInZone,
} from "./timezone";

export function getTodayLocal(iana: string, instant: Date = new Date()): string {
  return getLocalDateInZone(iana, instant);
}

export function getCurrentHour(iana: string, instant: Date = new Date()): number {
  return getLocalHourInZone(iana, instant);
}

export function getVisibleHours(
  date: string,
  iana: string,
  instant: Date = new Date(),
): number[] {
  const today = getTodayLocal(iana, instant);

  if (date > today) {
    return [];
  }

  if (date < today) {
    return Array.from({ length: 24 }, (_, hour) => hour);
  }

  const currentHour = getCurrentHour(iana, instant);
  return Array.from({ length: currentHour + 1 }, (_, hour) => hour);
}

export function getSwipeableHourCount(
  date: string,
  iana: string,
  instant: Date = new Date(),
): number {
  return getVisibleHours(date, iana, instant).length;
}

export function isHourVisible(
  date: string,
  hour: number,
  iana: string,
  instant: Date = new Date(),
): boolean {
  return getVisibleHours(date, iana, instant).includes(hour);
}
