import * as Localization from "expo-localization";

export function getDeviceTimezone(): string {
  const calendars = Localization.getCalendars();
  return calendars[0]?.timeZone ?? "UTC";
}
