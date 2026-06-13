import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";

import { getDeviceLocale } from "../utils/timezone";

import en from "./locales/en.json";
import es from "./locales/es.json";
import { resolveLocale, type SupportedLocale } from "./resolve-locale";

const i18n = createInstance();

let initPromise: Promise<void> | null = null;

export async function initI18n(locale: SupportedLocale): Promise<void> {
  if (i18n.isInitialized) {
    await i18n.changeLanguage(locale);
    return;
  }

  if (initPromise) {
    await initPromise;
    await i18n.changeLanguage(locale);
    return;
  }

  initPromise = i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      es: { translation: es },
    },
    lng: locale,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false,
    },
    returnNull: false,
  });

  await initPromise;
}

export async function setAppLocale(
  profileLocale: string | null,
  deviceLocale: string = getDeviceLocale(),
): Promise<void> {
  const locale = resolveLocale(profileLocale, deviceLocale);
  await initI18n(locale);
}

const deviceLocale = resolveLocale(null, getDeviceLocale());
void initI18n(deviceLocale);

export { i18n };
export { resolveLocale, type SupportedLocale } from "./resolve-locale";
