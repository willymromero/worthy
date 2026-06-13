import {
  blendHexColors,
  getCommittedTintColor,
  getSwipeTintColor,
  getSwipeTintProgress,
} from "../get-swipe-tint-color";

const BASE = "#F0F0F3";
const WORTH = "#43A047";
const NOT_WORTH = "#E53935";

describe("get-swipe-tint-color", () => {
  describe("U-3.5", () => {
    it("returns zero progress at rest", () => {
      expect(getSwipeTintProgress(0, 80)).toBe(0);
    });

    it("returns half progress at half threshold", () => {
      expect(getSwipeTintProgress(40, 80)).toBe(0.5);
      expect(getSwipeTintProgress(-40, 80)).toBe(0.5);
    });

    it("clamps progress at threshold", () => {
      expect(getSwipeTintProgress(80, 80)).toBe(1);
      expect(getSwipeTintProgress(120, 80)).toBe(1);
    });

    it("returns worth-ward color when swiping right", () => {
      const color = getSwipeTintColor(40, 80, BASE, WORTH, NOT_WORTH, BASE);

      expect(color).not.toBe(BASE);
      expect(color).not.toBe(getSwipeTintColor(-40, 80, BASE, WORTH, NOT_WORTH, BASE));
    });

    it("returns notWorth-ward color when swiping left", () => {
      const color = getSwipeTintColor(-40, 80, BASE, WORTH, NOT_WORTH, BASE);

      expect(color).not.toBe(BASE);
      expect(color).not.toBe(getSwipeTintColor(40, 80, BASE, WORTH, NOT_WORTH, BASE));
    });

    it("returns rest color when translateX is zero", () => {
      const rest = getCommittedTintColor("worth", BASE, WORTH, NOT_WORTH);

      expect(getSwipeTintColor(0, 80, BASE, WORTH, NOT_WORTH, rest)).toBe(rest);
    });

    it("blends toward target color at full progress", () => {
      const blended = blendHexColors(BASE, WORTH, 1);

      expect(blended).toBe("#b3d4b7");
    });
  });
});
