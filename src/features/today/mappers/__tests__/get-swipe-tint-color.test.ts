import {
  blendHexColors,
  getCommittedTintColor,
  getSwipeTintColor,
  getSwipeTintProgress,
  lerpHexColors,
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

    it("returns worth-ward color when swiping right from unrated", () => {
      const color = getSwipeTintColor(40, 80, BASE, WORTH, NOT_WORTH, BASE);

      expect(color).not.toBe(BASE);
      expect(color).not.toBe(getSwipeTintColor(-40, 80, BASE, WORTH, NOT_WORTH, BASE));
    });

    it("returns notWorth-ward color when swiping left from unrated", () => {
      const color = getSwipeTintColor(-40, 80, BASE, WORTH, NOT_WORTH, BASE);

      expect(color).not.toBe(BASE);
      expect(color).not.toBe(getSwipeTintColor(40, 80, BASE, WORTH, NOT_WORTH, BASE));
    });

    it("returns rest color when translateX is zero", () => {
      const rest = getCommittedTintColor("worth", BASE, WORTH, NOT_WORTH);

      expect(getSwipeTintColor(0, 80, BASE, WORTH, NOT_WORTH, rest)).toBe(rest);
    });

    it("blends toward target color at full committed blend", () => {
      const blended = blendHexColors(BASE, WORTH, 1);

      expect(blended).toBe("#91c494");
    });

    it("interpolates from current rest tint toward committed target at full swipe", () => {
      const worthRest = getCommittedTintColor("worth", BASE, WORTH, NOT_WORTH);
      const notWorthCommitted = getCommittedTintColor("notWorth", BASE, WORTH, NOT_WORTH);
      const atFullSwipe = getSwipeTintColor(-80, 80, BASE, WORTH, NOT_WORTH, worthRest);

      expect(atFullSwipe).toBe(notWorthCommitted);
    });

    it("morphs halfway when re-rating opposite direction", () => {
      const worthRest = getCommittedTintColor("worth", BASE, WORTH, NOT_WORTH);
      const notWorthCommitted = getCommittedTintColor("notWorth", BASE, WORTH, NOT_WORTH);
      const halfway = getSwipeTintColor(-40, 80, BASE, WORTH, NOT_WORTH, worthRest);
      const expectedHalfway = lerpHexColors(worthRest, notWorthCommitted, 0.5);

      expect(halfway).toBe(expectedHalfway);
    });

    it("stays near current tint when swiping same direction again", () => {
      const worthRest = getCommittedTintColor("worth", BASE, WORTH, NOT_WORTH);
      const worthCommitted = getCommittedTintColor("worth", BASE, WORTH, NOT_WORTH);
      const atHalfSwipe = getSwipeTintColor(40, 80, BASE, WORTH, NOT_WORTH, worthRest);

      expect(atHalfSwipe).toBe(lerpHexColors(worthRest, worthCommitted, 0.5));
      expect(atHalfSwipe).toBe(worthRest);
    });
  });
});
