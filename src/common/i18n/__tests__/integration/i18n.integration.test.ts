import { i18n, initI18n } from "../../index";
import { resolveLocale } from "../../resolve-locale";

describe("i18n integration", () => {
  describe("I-1b.1", () => {
    it("loads es.json when profile locale is es", async () => {
      const locale = resolveLocale("es", "en-US");
      await initI18n(locale);

      expect(i18n.language).toBe("es");
      expect(i18n.t("tabs.today")).toBe("Hoy");
    });
  });
});
