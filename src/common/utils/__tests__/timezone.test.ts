import {
  formatHourDisplay,
  formatHourNumber,
  formatHourRange,
  formatLocaleDate,
  getLocalDateInZone,
  getLocalHourInZone,
  isValidIanaTimezone,
  toUtcIso,
} from "../timezone";

const NYC = "America/New_York";

describe("timezone utilities", () => {
  describe("U-1.1 / AC-1.1", () => {
    it("returns correct local date and hour near midnight UTC in NYC", () => {
      const instant = new Date("2026-06-12T03:30:00.000Z");

      expect(getLocalDateInZone(NYC, instant)).toBe("2026-06-11");
      expect(getLocalHourInZone(NYC, instant)).toBe(23);
    });
  });

  describe("U-1.2 / AC-1.2", () => {
    it("returns correct local date and hour at midnight local in NYC", () => {
      const instant = new Date("2026-06-12T04:00:00.000Z");

      expect(getLocalDateInZone(NYC, instant)).toBe("2026-06-12");
      expect(getLocalHourInZone(NYC, instant)).toBe(0);
    });
  });

  describe("AC-1.5", () => {
    it("formats hour range with en-dash", () => {
      expect(formatHourRange(14)).toBe("14:00 – 14:59");
    });

    it("formats hour display with separate start and end", () => {
      expect(formatHourDisplay(14)).toEqual({
        start: "14:00",
        end: "14:59",
        range: "14:00 – 14:59",
      });
    });

    it("formats zero-padded 24h hour number without minutes", () => {
      expect(formatHourNumber(9)).toBe("09");
      expect(formatHourNumber(14)).toBe("14");
      expect(formatHourNumber(0)).toBe("00");
    });
  });

  describe("AC-1.6", () => {
    it("validates IANA timezones", () => {
      expect(isValidIanaTimezone("America/New_York")).toBe(true);
      expect(isValidIanaTimezone("UTC-5")).toBe(false);
    });
  });

  describe("U-1.8", () => {
    it("toUtcIso always ends with Z", () => {
      expect(toUtcIso(new Date("2026-06-12T12:00:00.000Z"))).toMatch(/Z$/);
    });
  });

  describe("formatLocaleDate", () => {
    it("formats date in English locale", () => {
      const formatted = formatLocaleDate("2026-06-12", "en");

      expect(formatted).toContain("2026");
      expect(formatted.toLowerCase()).toContain("june");
      expect(formatted).toContain("12");
    });

    it("formats date in Spanish locale", () => {
      const formatted = formatLocaleDate("2026-06-12", "es");

      expect(formatted).toContain("2026");
      expect(formatted.toLowerCase()).toContain("junio");
      expect(formatted).toContain("12");
    });
  });
});
