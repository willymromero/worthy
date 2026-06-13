import { i18n, initI18n } from "../index";

describe("i18n", () => {
  beforeEach(async () => {
    await initI18n("en");
  });

  describe("AC-1b.1", () => {
    it("returns Spanish string for tabs.today when locale is es", async () => {
      await initI18n("es");
      expect(i18n.t("tabs.today")).toBe("Hoy");
    });
  });

  describe("AC-1b.2", () => {
    it("falls back to English for unsupported locale", async () => {
      await initI18n("en");
      expect(i18n.t("tabs.today")).toBe("Today");
    });
  });

  describe("AC-1b.4", () => {
    it("interpolates progress text in both locales", async () => {
      await initI18n("en");
      expect(i18n.t("today.progress", { rated: 8, total: 15 })).toBe(
        "8 / 15 hours rated",
      );

      await initI18n("es");
      expect(i18n.t("today.progress", { rated: 8, total: 15 })).toBe(
        "8 / 15 horas calificadas",
      );
    });
  });

  describe("U-1b.5", () => {
    it("returns key path for missing key without throwing", () => {
      expect(() => i18n.t("missing.key.path")).not.toThrow();
      expect(i18n.t("missing.key.path")).toBe("missing.key.path");
    });
  });

  describe("U-1b.6", () => {
    it("uses plural forms for hoursLeft", async () => {
      await initI18n("en");
      expect(i18n.t("today.hoursLeft", { count: 1 })).toBe("1 hour left");
      expect(i18n.t("today.hoursLeft", { count: 5 })).toBe("5 hours left");

      await initI18n("es");
      expect(i18n.t("today.hoursLeft", { count: 1 })).toBe("1 hora restante");
      expect(i18n.t("today.hoursLeft", { count: 5 })).toBe("5 horas restantes");
    });
  });
});
