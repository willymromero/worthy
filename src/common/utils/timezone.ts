import * as Localization from "expo-localization";
import { DateTime, IANAZone } from "luxon";

import { toUtcIso } from "./to-utc-iso";

export { toUtcIso };

export function getDeviceTimezone(): string {
  const calendars = Localization.getCalendars();
  return calendars[0]?.timeZone ?? "UTC";
}

export function getDeviceLocale(): string {
  const locales = Localization.getLocales();
  return locales[0]?.languageTag ?? locales[0]?.languageCode ?? "en";
}

export function getLocalDateInZone(iana: string, instant: Date = new Date()): string {
  const date = DateTime.fromJSDate(instant, { zone: iana }).toISODate();
  if (!date) {
    throw new Error(`Invalid local date for timezone: ${iana}`);
  }
  return date;
}

export function getLocalHourInZone(iana: string, instant: Date = new Date()): number {
  return DateTime.fromJSDate(instant, { zone: iana }).hour;
}

export function isValidIanaTimezone(tz: string): boolean {
  return IANAZone.isValidZone(tz);
}

export function formatLocaleDate(isoDate: string, locale: string): string {
  return DateTime.fromISO(isoDate).setLocale(locale).toLocaleString(DateTime.DATE_FULL);
}

export function formatHourRange(hour: number, locale?: string): string {
  const start = String(hour).padStart(2, "0");
  const end = String(hour).padStart(2, "0");

  if (!locale) {
    return `${start}:00 – ${end}:59`;
  }

  const formatter = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const baseDate = DateTime.fromObject({ hour, minute: 0 });
  const endDate = DateTime.fromObject({ hour, minute: 59 });

  return `${formatter.format(baseDate.toJSDate())} – ${formatter.format(endDate.toJSDate())}`;
}
