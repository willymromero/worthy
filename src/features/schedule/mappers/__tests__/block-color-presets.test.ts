import {
  blockColorSchema,
} from "@/common/validation/schedule-block";

import {
  getPresetDefaultColor,
} from "../../constants/block-color-presets";

describe("schedule block validation and presets", () => {
  describe("U-5.3", () => {
    it("accepts #4CAF50 and rejects red", () => {
      expect(blockColorSchema.safeParse("#4CAF50").success).toBe(true);
      expect(blockColorSchema.safeParse("red").success).toBe(false);
      expect(blockColorSchema.safeParse("#GGG").success).toBe(false);
    });
  });

  describe("U-5.4", () => {
    it('seeds Workout preset with "#43A047"', () => {
      expect(getPresetDefaultColor("workout")).toBe("#43A047");
    });
  });
});
