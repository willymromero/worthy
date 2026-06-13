import { getHourCellColor } from "../get-hour-cell-color";

describe("get-hour-cell-color", () => {
  describe("U-3.4", () => {
    it("returns ratingUnrated for null and unrated", () => {
      expect(getHourCellColor(null)).toBe("ratingUnrated");
      expect(getHourCellColor("unrated")).toBe("ratingUnrated");
    });

    it("returns ratingWorth for worth state", () => {
      expect(getHourCellColor("worth")).toBe("ratingWorth");
    });

    it("returns ratingNotWorth for notWorth state", () => {
      expect(getHourCellColor("notWorth")).toBe("ratingNotWorth");
    });
  });
});
