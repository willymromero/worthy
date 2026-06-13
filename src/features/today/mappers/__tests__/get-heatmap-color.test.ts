import { getHeatmapColor } from "../get-heatmap-color";

const GRAY = "#C4C7CE";
const GREEN = "#43A047";
const RED = "#E53935";

describe("getHeatmapColor", () => {
  describe("U-4.2", () => {
    it("returns gray for zero worth hours", () => {
      expect(getHeatmapColor(0, GRAY, GREEN)).toBe(GRAY);
    });
  });

  describe("U-4.3", () => {
    it("returns lightest green for one worth hour and full green at twenty-four", () => {
      const oneHour = getHeatmapColor(1, GRAY, GREEN);
      const fullGreen = getHeatmapColor(24, GRAY, GREEN);

      expect(oneHour).not.toBe(GRAY);
      expect(oneHour).not.toBe(GREEN);
      expect(fullGreen.toLowerCase()).toBe(GREEN.toLowerCase());
    });
  });

  describe("U-4.4", () => {
    it("never returns the not-worth color for any worth count", () => {
      for (let count = 0; count <= 24; count += 1) {
        expect(getHeatmapColor(count, GRAY, GREEN)).not.toBe(RED);
      }
    });
  });

  describe("U-4.5", () => {
    it("returns gray for zero swipes regardless of schedule context", () => {
      expect(getHeatmapColor(0, GRAY, GREEN)).toBe(GRAY);
    });
  });
});
