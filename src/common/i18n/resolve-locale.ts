export const SUPPORTED_LOCALES = ["en", "es"] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export function resolveLocale(
  profileLocale: string | null,
  deviceLocale: string,
): SupportedLocale {
  if (profileLocale) {
    const base = profileLocale.split("-")[0];
    if (SUPPORTED_LOCALES.includes(base as SupportedLocale)) {
      return base as SupportedLocale;
    }
    return "en";
  }

  const deviceBase = deviceLocale.split("-")[0];
  if (SUPPORTED_LOCALES.includes(deviceBase as SupportedLocale)) {
    return deviceBase as SupportedLocale;
  }

  return "en";
}
