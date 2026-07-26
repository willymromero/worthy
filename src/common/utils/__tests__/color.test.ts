import { hexWithAlpha } from "../color";

describe("hexWithAlpha", () => {
  it("converts hex to rgba with alpha", () => {
    expect(hexWithAlpha("#4377FF", 0.3)).toBe("rgba(67, 119, 255, 0.3)");
  });

  it("clamps alpha to 0–1", () => {
    expect(hexWithAlpha("#000000", 2)).toBe("rgba(0, 0, 0, 1)");
    expect(hexWithAlpha("#000000", -1)).toBe("rgba(0, 0, 0, 0)");
  });
});
