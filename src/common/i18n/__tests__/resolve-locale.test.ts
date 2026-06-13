import { resolveLocale } from "../resolve-locale";

describe("resolveLocale", () => {
  describe("U-1b.1", () => {
    it("maps es-MX device locale to es", () => {
      expect(resolveLocale(null, "es-MX")).toBe("es");
    });
  });

  describe("U-1b.2", () => {
    it("profile locale overrides device locale", () => {
      expect(resolveLocale("en", "es")).toBe("en");
    });
  });

  describe("U-1b.3", () => {
    it("falls back to en for unsupported device locale", () => {
      expect(resolveLocale(null, "de")).toBe("en");
    });
  });
});
